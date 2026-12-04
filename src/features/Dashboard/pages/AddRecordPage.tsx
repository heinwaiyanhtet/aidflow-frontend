import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  Button,
  Calendar,
  DateField,
  DatePicker,
  FieldError,
  Form,
  Input,
  Label,
  TextField,
} from "@heroui/react";
import { parseDate } from "@internationalized/date";
import {
  LuArrowLeft,
  LuArrowRight,
  LuCheck,
  LuDownload,
  LuFileSpreadsheet,
  LuPlus,
  LuUpload,
} from "react-icons/lu";
import PageHeader from "@/components/PageHeader";
import useCreateDistribution from "../hooks/useCreateDistribution";
import useExcelImport from "../hooks/useExcelImport";

const emptyForm = { township: "", aidType: "", quantity: "", date: "" };

export default function AddRecordPage() {
  const [form, setForm] = useState(emptyForm);
  const [fileName, setFileName] = useState("");
  const [templateError, setTemplateError] = useState<string | null>(null);
  const { createDistribution, loading, success, error, reset } =
    useCreateDistribution();
  const { handleExcelUpload, uploading, importError, importSuccess } =
    useExcelImport();
  const update = (name: keyof typeof emptyForm, value: string) =>
    setForm((current) => ({ ...current, [name]: value }));
  const clear = () => {
    setForm(emptyForm);
    reset();
  };
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await createDistribution({
      township: form.township,
      aidType: form.aidType,
      quantity: Number(form.quantity),
      date: form.date,
    });
  };
  const downloadTemplate = async () => {
    setTemplateError(null);
    try {
      const XLSX = await import("xlsx");
      const workbook = XLSX.utils.book_new();
      const sheet = XLSX.utils.aoa_to_sheet([
        ["Township", "Aid Type", "Quantity", "Date"],
      ]);
      sheet["!cols"] = [{ wch: 24 }, { wch: 22 }, { wch: 16 }, { wch: 18 }];
      XLSX.utils.book_append_sheet(workbook, sheet, "Distributions");
      XLSX.writeFile(workbook, "distribution-template.xlsx");
    } catch {
      setTemplateError("Could not download the template. Please try again.");
    }
  };
  return (
    <>
      <PageHeader
        eyebrow="Keep your impact in view"
        title="Record a distribution."
        description="Add the details of a delivery, or bring in existing records from a spreadsheet."
        action={
          <Link className="button button--outline" to="/dashboard/record-list">
            <LuArrowLeft aria-hidden="true" /> Back to records
          </Link>
        }
      />
      <div className="form-layout">
        <section className="panel" aria-label="Add distribution">
          <div className="panel-heading">
            <div>
              <h2>Distribution details</h2>
              <p>A few details today. A clearer picture tomorrow.</p>
            </div>
            <span className="stat-icon">
              <LuPlus aria-hidden="true" />
            </span>
          </div>
          {success ? (
            <div className="form-body">
              <div className="notice success" role="status">
                <LuCheck aria-hidden="true" /> Distribution saved. Your new
                record is ready to view.
              </div>
              <div className="form-action-buttons">
                <Button variant="outline" onPress={clear}>
                  Add another
                </Button>
                <Link
                  className="button button--primary"
                  to="/dashboard/record-list"
                >
                  View records <LuArrowRight aria-hidden="true" />
                </Link>
              </div>
            </div>
          ) : (
            <Form className="form-body" onSubmit={submit} onReset={clear}>
              {error && (
                <div className="notice error" role="alert">
                  {error} Your entered details have been kept.
                </div>
              )}
              <div className="form-fields">
                <TextField
                  name="township"
                  value={form.township}
                  onChange={(value) => update("township", value)}
                  isRequired
                  isDisabled={loading}
                >
                  <Label>Township</Label>
                  <Input
                    placeholder="e.g. Hlaing"
                    autoComplete="address-level3"
                  />
                  <FieldError />
                </TextField>
                <TextField
                  name="aidType"
                  value={form.aidType}
                  onChange={(value) => update("aidType", value)}
                  isRequired
                  isDisabled={loading}
                >
                  <Label>Aid type</Label>
                  <Input placeholder="e.g. Food packages" />
                  <FieldError />
                </TextField>
                <TextField
                  name="quantity"
                  value={form.quantity}
                  onChange={(value) => update("quantity", value)}
                  isRequired
                  isDisabled={loading}
                >
                  <Label>Quantity</Label>
                  <Input
                    type="number"
                    min={1}
                    max={2147483647}
                    step={1}
                    placeholder="Enter a whole number"
                  />
                  <FieldError />
                </TextField>
                <DatePicker
                  name="date"
                  value={form.date ? parseDate(form.date) : null}
                  onChange={(value) => update("date", value?.toString() || "")}
                  isRequired
                  isDisabled={loading}
                >
                  <Label>Distribution date</Label>
                  <DateField.Group fullWidth>
                    <DateField.Input>
                      {(segment) => <DateField.Segment segment={segment} />}
                    </DateField.Input>
                    <DateField.Suffix>
                      <DatePicker.Trigger>
                        <DatePicker.TriggerIndicator />
                      </DatePicker.Trigger>
                    </DateField.Suffix>
                  </DateField.Group>
                  <DatePicker.Popover>
                    <Calendar aria-label="Distribution date">
                      <Calendar.Header>
                        <Calendar.YearPickerTrigger>
                          <Calendar.YearPickerTriggerHeading />
                          <Calendar.YearPickerTriggerIndicator />
                        </Calendar.YearPickerTrigger>
                        <Calendar.NavButton slot="previous" />
                        <Calendar.NavButton slot="next" />
                      </Calendar.Header>
                      <Calendar.Grid>
                        <Calendar.GridHeader>
                          {(day) => (
                            <Calendar.HeaderCell>{day}</Calendar.HeaderCell>
                          )}
                        </Calendar.GridHeader>
                        <Calendar.GridBody>
                          {(date) => <Calendar.Cell date={date} />}
                        </Calendar.GridBody>
                      </Calendar.Grid>
                      <Calendar.YearPickerGrid>
                        <Calendar.YearPickerGridBody>
                          {({ year }) => (
                            <Calendar.YearPickerCell year={year} />
                          )}
                        </Calendar.YearPickerGridBody>
                      </Calendar.YearPickerGrid>
                    </Calendar>
                  </DatePicker.Popover>
                  <FieldError />
                </DatePicker>
              </div>
              <div className="form-actions">
                <span className="form-required-note">
                  All fields are required.
                </span>
                <div className="form-action-buttons">
                  <Button variant="outline" type="reset" isDisabled={loading}>
                    Clear
                  </Button>
                  <Button
                    type="submit"
                    isPending={loading}
                    isDisabled={loading}
                  >
                    <LuCheck aria-hidden="true" />
                    {loading ? "Saving distribution…" : "Save distribution"}
                  </Button>
                </div>
              </div>
            </Form>
          )}
        </section>
        <aside className="panel import-panel" aria-label="Spreadsheet import">
          <span className="import-icon">
            <LuFileSpreadsheet aria-hidden="true" />
          </span>
          <h2>Already have a spreadsheet?</h2>
          <p>
            Save time by adding multiple distribution records in one upload.
          </p>
          <label className="upload-zone">
            <LuUpload aria-hidden="true" />
            <strong>
              {uploading ? "Importing your records…" : "Choose an Excel file"}
            </strong>
            <span>{fileName || ".xlsx or .xls format"}</span>
            <input
              type="file"
              accept=".xlsx,.xls"
              aria-label="Import Excel spreadsheet"
              disabled={uploading}
              onChange={(event) => {
                setFileName(event.target.files?.[0]?.name || "");
                void handleExcelUpload(event);
              }}
            />
          </label>
          <div className="import-template">
            <Button
              variant="ghost"
              size="sm"
              onPress={() => {
                void downloadTemplate();
              }}
            >
              <LuDownload aria-hidden="true" /> Download blank template
            </Button>
          </div>
          {uploading && (
            <p role="status">Reading and importing your spreadsheet…</p>
          )}
          {importError && (
            <div className="notice error" role="alert">
              {importError}
            </div>
          )}
          {templateError && (
            <div className="notice error" role="alert">
              {templateError}
            </div>
          )}
          {importSuccess !== null && (
            <div
              className={`notice ${importSuccess > 0 ? "success" : ""}`}
              role="status"
            >
              {importSuccess > 0
                ? `${importSuccess} ${importSuccess === 1 ? "record" : "records"} imported successfully.`
                : "No records were imported. Check your spreadsheet before trying again."}
              <br />
              <Link className="text-link" to="/dashboard/record-list">
                View distribution records <LuArrowRight aria-hidden="true" />
              </Link>
            </div>
          )}
          <div className="import-columns">
            <h3>What your file needs</h3>
            <p>
              <code>Township</code>
              <code>Aid Type</code>
              <code>Quantity</code>
              <code>Date</code>
            </p>
            <p>
              One distribution per row. Use a positive whole number for quantity
              and YYYY-MM-DD for dates.
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}
