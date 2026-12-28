import { useEffect, useRef, type ReactNode, type MouseEvent } from "react";
import {
  documents,
  isAmendment,
  isFiling,
  name,
  money,
  type Entry,
} from "./model";
import { readPDF, enableDismissal } from "./reader.js";

function PDFLink({
  file,
  vendor,
  children,
  className,
}: {
  file: string;
  vendor: string;
  children: ReactNode;
  className?: string;
}) {
  function open(e: MouseEvent<HTMLAnchorElement>) {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    readPDF(e.currentTarget, vendor);
  }
  return (
    <a
      href={"data/" + file + ".pdf"}
      target="_blank"
      rel="noopener"
      onClick={open}
      className={className}
      title="Read PDF here"
      aria-label={"Read PDF for " + vendor + " " + file}
    >
      {children}
    </a>
  );
}
function Icon({ path }: { path: string }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={path} />
    </svg>
  );
}
export function RecordRow({ row, open }: { row: Entry; open: () => void }) {
  if (!isFiling(row))
    return (
      <button className="row" onClick={open}>
        <b>
          {row.item}
          <sub>{row.code}</sub>
        </b>
        <span>{row.fund}</span>
        <strong>{money(row.cents)} ›</strong>
      </button>
    );
  const file = documents.get(row.id);
  const label = row.vendor + " " + row.file;
  const doc = <Icon path="M5 2h9l5 5v15H5zM14 2v6h5M9 12h6M9 16h6" />;
  const save = <Icon path="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5" />;
  return (
    <div className="filing">
      <button className="summary" aria-haspopup="dialog" onClick={open}>
        <b>
          {row.vendor}
          <sub>
            {row.file.replace(".pdf", "")}
            {isAmendment(row) && " · Amendment"}
          </sub>
        </b>
        <span>{row.signed}</span>
        <strong>{row.estimate}</strong>
        <span className="action" title="Quick view">
          <Icon path="M2 12Q12 -4 22 12Q12 28 2 12Z M9 12a3 3 0 1 0 6 0a3 3 0 1 0 -6 0" />
        </span>
      </button>
      {file ? (
        <>
          <PDFLink file={file} vendor={row.vendor} className="action">
            {doc}
          </PDFLink>
          <a
            className="action"
            href={"data/" + file + ".pdf"}
            download
            title="Download PDF"
            aria-label={"Download PDF for " + label}
          >
            {save}
          </a>
        </>
      ) : (
        [doc, save].map((icon, i) => (
          <button
            key={i}
            className="action"
            disabled
            title="PDF unavailable"
            aria-label={"PDF unavailable for " + label}
          >
            {icon}
          </button>
        ))
      )}
    </div>
  );
}
export function Details({
  row: r,
  onClose,
}: {
  row: Entry;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    enableDismissal(dialog);
    dialog.showModal();
    return () => dialog.close();
  }, []);
  const file = isFiling(r) ? documents.get(r.id) : undefined;
  const fields = isFiling(r)
    ? {
        "Gateway estimate": r.estimate,
        "Sign date": r.signed,
        "Contract end": r.end,
        "Date added": r.added,
        "Gateway ID": r.id,
        Document: r.file,
        "Paid to date": "Unknown",
      }
    : {
        Disbursement: money(r.cents),
        Fund: r.fund,
        "Fund number": r.number,
        "Expense code": r.code,
        "Gateway category": r.category,
      };
  return (
    <dialog
      ref={ref}
      className={file ? "preview" : ""}
      onClose={onClose}
      aria-labelledby="record-title"
    >
      <button
        id="close"
        aria-label="Close"
        onClick={() => ref.current?.close()}
      >
        ×
      </button>
      <article>
        <small>{isFiling(r) ? "2026 CONTRACT FILING" : "2025 SPENDING"}</small>
        <h2 id="record-title">{name(r)}</h2>
        {file ? (
          <>
            <div className="line">
              <b>{file}.pdf · Page 1</b>
              <a href={"data/" + file + ".pdf"} download>
                Download PDF ↓
              </a>
            </div>
            <PDFLink file={file} vendor={name(r)}>
              <img
                src={"data/" + file + ".jpg"}
                alt={"First page of " + file + ". Open full PDF here"}
              />
            </PDFLink>
          </>
        ) : (
          isFiling(r) && <p>This PDF is unavailable in the local archive.</p>
        )}
        {Object.entries(fields).map(([k, v]) => (
          <p key={k} className="line">
            {k}
            <b>{v}</b>
          </p>
        ))}
        {file?.startsWith("22751") && (
          <>
            <h3>FYI Center building assessment</h3>
            <p>
              Marion Superior Court put Schmidt in charge of the 3D scan.
              Amendment 1 raised the scan allowance from $2,500 to $10,000. The
              agreement estimate rose from $33,500 to $41,000 (+22.4%).
            </p>
            <p>
              <a download href="data/22751.pdf">
                Agreement ↓
              </a>{" "}
              ·{" "}
              <a download href="data/22751-A1.pdf">
                Amendment ↓
              </a>
            </p>
          </>
        )}
        <a href="#sources">View sources ↗</a>
      </article>
    </dialog>
  );
}
