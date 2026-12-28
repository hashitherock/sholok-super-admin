import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ClipboardList, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { DataNotice, Empty, PageHead } from "@/components/admin/DataNotice";
import {
  createServiceRecord, deleteServiceRecord, updateServiceConfiguration, updateServiceRecord,
  useAdminStore,
} from "@/lib/admin-store";
import { navLink, serviceItems } from "@/lib/nav-registry";
import {
  fieldFormValues, serviceWorkflows, validateFieldValues,
  type FieldSpec, type FieldValue, type ServiceRecord, type ServiceWorkflowId,
} from "@/lib/service-workflows";

type EditorState = { record: ServiceRecord | null; open: boolean };

export function queryServiceRecords(records: ServiceRecord[], text: string, status: string) {
  const term = text.trim().toLowerCase();
  return records.filter((record) =>
    (status === "all" || record.status === status) &&
    (!term || `${record.title} ${record.status} ${record.id} ${Object.values(record.fields).join(" ")}`.toLowerCase().includes(term)),
  );
}

function statusTone(value: string) {
  const normalized = value.toLowerCase();
  if (["active", "published", "approved", "available", "verified", "configured", "open", "accepted"].includes(normalized)) return "bg-primary/10 text-primary";
  if (["restricted", "rejected", "disabled", "closed", "removed", "suspended", "retired"].includes(normalized)) return "bg-destructive/10 text-destructive";
  return "bg-accent text-accent-foreground";
}

function DynamicField({
  spec, id, value, error, onChange,
}: {
  spec: FieldSpec;
  id: string;
  value: string;
  error?: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex min-h-9 items-center justify-between gap-3">
        <Label htmlFor={id}>{spec.label}{spec.required ? " *" : ""}</Label>
        {spec.kind === "toggle" && (
          <Switch id={id} checked={value === "true"} onCheckedChange={(checked) => onChange(String(checked))} aria-label={spec.label} />
        )}
      </div>
      {spec.kind === "toggle" ? null : spec.kind === "select" ? (
        <Select value={value || spec.options?.[0] || ""} onValueChange={onChange}>
          <SelectTrigger id={id} aria-label={spec.label} aria-invalid={Boolean(error)}><SelectValue placeholder={`Choose ${spec.label.toLowerCase()}`} /></SelectTrigger>
          <SelectContent>{(spec.options ?? []).map((option) => <SelectItem key={option} value={option}>{option}</SelectItem>)}</SelectContent>
        </Select>
      ) : spec.kind === "textarea" ? (
        <Textarea id={id} value={value} onChange={(event) => onChange(event.target.value)} placeholder={spec.placeholder} aria-invalid={Boolean(error)} />
      ) : (
        <Input id={id} type={spec.kind === "number" ? "number" : "text"} min={spec.min} value={value} onChange={(event) => onChange(event.target.value)} placeholder={spec.placeholder} aria-invalid={Boolean(error)} />
      )}
      {error && <p className="text-xs text-destructive" role="alert">{error}</p>}
    </div>
  );
}

function ConfigurationForm({
  serviceId, initial, fields,
}: {
  serviceId: ServiceWorkflowId;
  initial: Record<string, FieldValue>;
  fields: FieldSpec[];
}) {
  const [values, setValues] = useState(() => fieldFormValues(fields, initial));
  const [errors, setErrors] = useState<Record<string, string>>({});

  const save = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = validateFieldValues(fields, values);
    if (!result.ok) { setErrors(result.errors); return; }
    if (updateServiceConfiguration(serviceId, result.values)) toast.success("Configuration saved in this browser.");
    else toast.error("Configuration could not be saved.");
  };

  return (
    <form onSubmit={save} className="space-y-4" noValidate data-testid="configuration-form">
      <div className="grid gap-4 sm:grid-cols-2">
        {fields.map((spec) => (
      <DynamicField
            key={spec.key}
            spec={spec}
            id={`config-${serviceId}-${spec.key}`}
            value={values[spec.key] ?? ""}
            error={errors[spec.key] ?? ""}
            onChange={(value) => { setValues((current) => ({ ...current, [spec.key]: value })); setErrors((current) => ({ ...current, [spec.key]: "" })); }}
          />
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
        <p className="text-xs text-muted-foreground">Saving changes this service’s local configuration only.</p>
        <Button type="submit" data-testid="save-configuration">Save configuration</Button>
      </div>
    </form>
  );
}

function RecordEditor({
  serviceId, record, statuses, onClose,
}: {
  serviceId: ServiceWorkflowId;
  record: ServiceRecord | null;
  statuses: string[];
  onClose: () => void;
}) {
  const definition = serviceWorkflows[serviceId];
  const [title, setTitle] = useState(record?.title ?? "");
  const [status, setStatus] = useState(record?.status ?? definition.statusOptions[0] ?? "active");
  const [values, setValues] = useState(() => fieldFormValues(definition.recordFields, record?.fields ?? {}));
  const [errors, setErrors] = useState<Record<string, string>>({});

  const save = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!title.trim()) nextErrors["title"] = "A record name is required.";
    else if (title.trim().length > 120) nextErrors["title"] = "Keep the name under 120 characters.";
    const result = validateFieldValues(definition.recordFields, values);
    if (!result.ok) Object.assign(nextErrors, result.errors);
    if (Object.keys(nextErrors).length) { setErrors(nextErrors); return; }
    if (!result.ok) return;
    const nextRecord = { title: title.trim(), status, fields: result.values };
    const saved = record
      ? updateServiceRecord(serviceId, record.id, nextRecord)
      : createServiceRecord(serviceId, nextRecord);
    if (saved) { toast.success(record ? "Record updated." : "Record added."); onClose(); }
    else toast.error("Record could not be saved.");
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[88vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{record ? `Edit ${definition.recordTitleLabel}` : `Add ${definition.recordTitleLabel}`}</DialogTitle>
          <DialogDescription>Changes stay in this browser and remain within the {serviceId} service workspace.</DialogDescription>
        </DialogHeader>
        <form onSubmit={save} className="space-y-4" noValidate data-testid="record-form">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor={`record-${serviceId}-title`}>{definition.recordTitleLabel} *</Label>
              <Input id={`record-${serviceId}-title`} aria-label={definition.recordTitleLabel} value={title} onChange={(event) => { setTitle(event.target.value); setErrors((current) => ({ ...current, ["title"]: "" })); }} aria-invalid={Boolean(errors["title"])} maxLength={120} />
              {errors["title"] && <p className="text-xs text-destructive" role="alert">{errors["title"]}</p>}
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor={`record-${serviceId}-status`}>Status</Label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger id={`record-${serviceId}-status`} aria-label="Record status"><SelectValue /></SelectTrigger>
                <SelectContent>{statuses.map((option) => <SelectItem key={option} value={option}>{option}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            {definition.recordFields.map((spec) => (
              <DynamicField
                key={spec.key}
                spec={spec}
                id={`record-${serviceId}-${spec.key}`}
                value={values[spec.key] ?? ""}
                error={errors[spec.key] ?? ""}
                onChange={(value) => { setValues((current) => ({ ...current, [spec.key]: value })); setErrors((current) => ({ ...current, [spec.key]: "" })); }}
              />
            ))}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" data-testid="save-record">{record ? "Save changes" : "Add record"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function RecordDetails({ record, onClose }: { record: ServiceRecord; onClose: () => void }) {
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[85vh] overflow-y-auto">
        <DialogHeader><DialogTitle>{record.title}</DialogTitle><DialogDescription>Local record {record.id}</DialogDescription></DialogHeader>
        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div><dt className="text-xs text-muted-foreground">Status</dt><dd className="font-medium">{record.status}</dd></div>
          {Object.entries(record.fields).map(([key, value]) => (
            <div key={key} className="min-w-0"><dt className="text-xs capitalize text-muted-foreground">{key.replace(/[A-Z]/g, (letter) => ` ${letter.toLowerCase()}`)}</dt><dd className="break-words font-medium">{String(value) || "—"}</dd></div>
          ))}
          <div><dt className="text-xs text-muted-foreground">Created</dt><dd className="font-medium">{new Date(record.createdAt).toLocaleString()}</dd></div>
          <div><dt className="text-xs text-muted-foreground">Last updated</dt><dd className="font-medium">{new Date(record.updatedAt).toLocaleString()}</dd></div>
        </dl>
      </DialogContent>
    </Dialog>
  );
}

function RelatedLocalRecords({ serviceId, data }: { serviceId: ServiceWorkflowId; data: ReturnType<typeof useAdminStore>["data"] }) {
  if (serviceId === "shopping" || serviceId === "smart-store") {
    const orders = data.orders.filter((order) => order.serviceId === serviceId).slice(0, 5);
    const label = serviceId === "shopping" ? "Customer marketplace orders" : "Vendor-side orders";
    return (
      <Card data-testid="related-records">
        <CardHeader><CardTitle className="text-base">{label}</CardTitle></CardHeader>
        <CardContent>
          {orders.length ? <div className="space-y-2">{orders.map((order) => <div key={order.id} className="flex flex-wrap items-center justify-between gap-2 rounded-md border p-3 text-sm"><span className="font-medium">{order.id}</span><span>{order.status}</span><span>৳{order.amount.toLocaleString("en-US")}</span></div>)}</div> : <Empty>No linked orders are in the local records yet.</Empty>}
          <p className="mt-3 text-xs text-muted-foreground">Read from the shared order register; these are not copied into service records.</p>
        </CardContent>
      </Card>
    );
  }
  if (serviceId === "pay") {
    return (
      <Card data-testid="related-records">
        <CardHeader><CardTitle className="text-base">Shared transaction register</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-2">{data.transactions.slice(0, 5).map((transaction) => <div key={transaction.id} className="flex flex-wrap items-center justify-between gap-2 rounded-md border p-3 text-sm"><span className="font-medium">{transaction.id}</span><span>{transaction.status}</span><span>৳{transaction.amount.toLocaleString("en-US")}</span></div>)}</div>
          <p className="mt-3 text-xs text-muted-foreground">Pay reads the shared transaction records. No payment or refund is processed.</p>
        </CardContent>
      </Card>
    );
  }
  if (serviceId === "my-account") {
    return (
      <Card data-testid="related-records">
        <CardHeader><CardTitle className="text-base">Shared account directory</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-2">{data.users.slice(0, 5).map((user) => <div key={user.id} className="flex flex-wrap items-center justify-between gap-2 rounded-md border p-3 text-sm"><span className="font-medium">{user.id} · {user.name}</span><span>{user.status}</span><span className="text-muted-foreground">{user.serviceId}</span></div>)}</div>
          <p className="mt-3 text-xs text-muted-foreground">Account previews use the shared local user records, not duplicate profiles.</p>
        </CardContent>
      </Card>
    );
  }
  return null;
}

export function ServiceManagement({ serviceId }: { serviceId: ServiceWorkflowId }) {
  const { data } = useAdminStore();
  const definition = serviceWorkflows[serviceId];
  const service = data.services.find((item) => item.id === serviceId);
  const workspace = data.serviceWorkspaces[serviceId];
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [editor, setEditor] = useState<EditorState>({ record: null, open: false });
  const [detail, setDetail] = useState<ServiceRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ServiceRecord | null>(null);

  const statuses = useMemo(() => [...new Set([...definition.statusOptions, ...(workspace?.records.map((record) => record.status) ?? [])])], [definition.statusOptions, workspace?.records]);
  const records = useMemo(() => queryServiceRecords(workspace?.records ?? [], search, filterStatus), [workspace?.records, search, filterStatus]);
  const navItem = serviceItems.find((item) => item.serviceId === serviceId);
  const localLimit = "localLimit" in definition ? definition.localLimit : undefined;

  if (!service || !workspace || !navItem) {
    return <Empty>This service workspace is unavailable. Return to All Services and check the local saved records.</Empty>;
  }

  const setRecordStatus = (record: ServiceRecord, status: string) => {
    if (updateServiceRecord(serviceId, record.id, { title: record.title, status, fields: record.fields })) toast.success("Record status updated.");
    else toast.error("Record status could not be updated.");
  };

  const confirmDelete = () => {
    if (deleteTarget && deleteServiceRecord(serviceId, deleteTarget.id)) toast.success("Record deleted from this browser.");
    else toast.error("Record could not be deleted.");
    setDeleteTarget(null);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link {...navLink("/services/all")} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" aria-hidden /> All Services</Link>
        <Badge variant="outline">Canonical service ID: {service.id}</Badge>
      </div>
      <PageHead title={service.name} description={definition.purpose} actions={<Badge className="bg-primary/10 text-primary">{service.status}</Badge>} />
      <DataNotice />

      <div className="grid gap-3 sm:grid-cols-3">
        <Card><CardContent className="flex items-center gap-3 p-4"><div className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary"><navItem.icon className="size-5" aria-hidden /></div><div className="min-w-0"><p className="text-xs text-muted-foreground">Service purpose</p><p className="truncate text-sm font-medium">{service.category} administration</p></div></CardContent></Card>
        <Card><CardContent className="flex items-center gap-3 p-4"><ClipboardList className="size-5 shrink-0 text-primary" aria-hidden /><div><p className="text-xs text-muted-foreground">Workspace records</p><p className="text-lg font-semibold">{workspace.records.length}</p></div></CardContent></Card>
        <Card><CardContent className="flex items-center gap-3 p-4"><span className="size-2 shrink-0 rounded-full bg-primary" aria-hidden /><div className="min-w-0"><p className="text-xs text-muted-foreground">Configuration last saved</p><p className="truncate text-sm font-medium">{new Date(workspace.configUpdatedAt).toLocaleString()}</p></div></CardContent></Card>
      </div>

      {localLimit && <p className="rounded-lg border border-dashed bg-muted/40 px-4 py-3 text-sm text-muted-foreground">{localLimit}</p>}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.05fr)_minmax(0,1.35fr)]">
        <Card className="min-w-0">
          <CardHeader><CardTitle className="text-base">{definition.configTitle}</CardTitle></CardHeader>
          <CardContent><ConfigurationForm key={serviceId} serviceId={serviceId} initial={workspace.config} fields={definition.configFields} /></CardContent>
        </Card>

        <Card className="min-w-0">
          <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0"><CardTitle className="text-base">{definition.collectionTitle}</CardTitle><p className="mt-1 text-sm text-muted-foreground">{records.length} matching record{records.length === 1 ? "" : "s"}</p></div>
            <Button onClick={() => setEditor({ record: null, open: true })}><Plus className="size-4" aria-hidden /> Add record</Button>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_12rem]">
              <div className="relative"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden /><Input className="pl-9" aria-label={`Search ${definition.collectionTitle}`} placeholder={`Search ${definition.collectionTitle.toLowerCase()}…`} value={search} onChange={(event) => setSearch(event.target.value)} /></div>
              <Select value={filterStatus} onValueChange={setFilterStatus}><SelectTrigger aria-label="Filter by record status"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All statuses</SelectItem>{statuses.map((status) => <SelectItem key={status} value={status}>{status}</SelectItem>)}</SelectContent></Select>
            </div>
            {records.length === 0 ? (
              <Empty>{workspace.records.length ? "No records match this search and status filter." : `No ${definition.collectionTitle.toLowerCase()} yet. Add the first local record.`}</Empty>
            ) : (
              <div className="overflow-x-auto rounded-lg border">
                <Table>
                  <TableHeader><TableRow><TableHead>{definition.recordTitleLabel}</TableHead><TableHead>Status</TableHead><TableHead>Updated</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {records.map((record) => (
                      <TableRow key={record.id} data-testid="service-record-row">
                        <TableCell className="min-w-44"><p className="font-medium">{record.title}</p><p className="text-xs text-muted-foreground">{record.id}</p></TableCell>
                        <TableCell><Select value={record.status} onValueChange={(status) => setRecordStatus(record, status)}><SelectTrigger className="h-8 min-w-32" aria-label={`Status for ${record.title}`}><SelectValue /></SelectTrigger><SelectContent>{statuses.map((status) => <SelectItem key={status} value={status}>{status}</SelectItem>)}</SelectContent></Select><span className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-[10px] ${statusTone(record.status)}`}>{record.status}</span></TableCell>
                        <TableCell className="whitespace-nowrap text-xs text-muted-foreground">{new Date(record.updatedAt).toLocaleDateString()}</TableCell>
                        <TableCell className="text-right"><div className="flex justify-end gap-1"><Button size="sm" variant="ghost" onClick={() => setDetail(record)} aria-label={`Details for ${record.title}`}>Details</Button><Button size="icon" variant="ghost" onClick={() => setEditor({ record, open: true })} aria-label={`Edit ${record.title}`}><Pencil className="size-4" aria-hidden /></Button><Button size="icon" variant="ghost" onClick={() => setDeleteTarget(record)} aria-label={`Delete ${record.title}`}><Trash2 className="size-4" aria-hidden /></Button></div></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
            <p className="text-xs text-muted-foreground">Records are scoped under this canonical service ID; adding one never creates another service.</p>
          </CardContent>
        </Card>
      </div>

      <RelatedLocalRecords serviceId={serviceId} data={data} />

      {editor.open && <RecordEditor key={editor.record?.id ?? "new"} serviceId={serviceId} record={editor.record} statuses={statuses} onClose={() => setEditor({ record: null, open: false })} />}
      {detail && <RecordDetails record={detail} onClose={() => setDetail(null)} />}
      <AlertDialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Delete this local record?</AlertDialogTitle><AlertDialogDescription>{deleteTarget?.title} will be removed from this browser’s {service.name} workspace. This does not affect the service registry.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90"><Trash2 className="size-4" aria-hidden /> Delete record</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}