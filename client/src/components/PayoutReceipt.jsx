import { forwardRef } from "react";
import { formatDate } from "../utils/format.js";

function ReceiptRow({ label, value, y, height = 64, emphasized = false }) {
  const text = String(value || "—");

  return (
    <g>
      <rect
        x="52"
        y={y}
        width="656"
        height={height}
        rx="10"
        fill={emphasized ? "#ecfdf5" : "#f8fafc"}
        stroke={emphasized ? "#a7f3d0" : "#e2e8f0"}
      />
      <text
        x="76"
        y={y + height / 2 + 5}
        fill="#64748b"
        fontSize="16"
        fontWeight="600"
        fontFamily="Arial, sans-serif"
      >
        {label}
      </text>
      <text
        x="684"
        y={y + height / 2 + 6}
        textAnchor="end"
        textLength={text.length > 38 ? "410" : undefined}
        lengthAdjust="spacingAndGlyphs"
        fill={emphasized ? "#047857" : "#0f172a"}
        fontSize={emphasized ? "24" : "18"}
        fontWeight="700"
        fontFamily="Arial, sans-serif"
      >
        {text}
      </text>
    </g>
  );
}

function wrapText(value, maxLength = 72, maxLines = 3) {
  const words = String(value || "—")
    .split(/\s+/)
    .flatMap((word) => {
      if (word.length <= maxLength) return [word];
      return Array.from(
        { length: Math.ceil(word.length / maxLength) },
        (_, index) => word.slice(index * maxLength, (index + 1) * maxLength)
      );
    });
  const lines = [];
  let line = "";

  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (next.length > maxLength && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    lines.length = maxLines;
    lines[maxLines - 1] = `${lines[maxLines - 1].slice(0, maxLength - 1)}…`;
  }
  return lines;
}

const PayoutReceipt = forwardRef(function PayoutReceipt({ payout, kametiName, className = "" }, ref) {
  const noteLines = wrapText(payout.notes);

  return (
    <svg
      ref={ref}
      xmlns="http://www.w3.org/2000/svg"
      width="760"
      height="1100"
      viewBox="0 0 760 1100"
      role="img"
      aria-label={`Paid payout receipt for ${payout.memberName}`}
      className={`block h-auto max-h-[calc(92vh-15rem)] max-w-full ${className}`}
    >
      <rect width="760" height="1100" fill="#ffffff" />
      <path d="M0 0h760v164H0z" fill="#064e3b" />
      <path d="M0 150h760v14H0z" fill="#10b981" opacity=".8" />
      <text
        x="52"
        y="68"
        fill="#ffffff"
        fontSize="28"
        fontWeight="700"
        letterSpacing="2"
        fontFamily="Arial, sans-serif"
      >
        KAMETI MANAGER
      </text>
      <text
        x="52"
        y="105"
        fill="#d1fae5"
        fontSize="18"
        fontWeight="500"
        fontFamily="Arial, sans-serif"
      >
        {kametiName || "Kameti"}
      </text>
      <text
        x="52"
        y="137"
        fill="#a7f3d0"
        fontSize="13"
        letterSpacing="1.5"
        fontFamily="Arial, sans-serif"
      >
        OFFICIAL PAYOUT RECORD
      </text>

      <text
        x="52"
        y="221"
        fill="#0f172a"
        fontSize="27"
        fontWeight="700"
        letterSpacing=".5"
        fontFamily="Arial, sans-serif"
      >
        PAYOUT RECEIPT
      </text>
      <text
        x="52"
        y="253"
        fill="#64748b"
        fontSize="14"
        fontFamily="Arial, sans-serif"
      >
        Receipt #{String(payout.id).slice(-8).toUpperCase()}
      </text>

      <rect x="520" y="184" width="188" height="82" rx="14" fill="#ecfdf5" stroke="#34d399" strokeWidth="2" />
      <text
        x="614"
        y="218"
        textAnchor="middle"
        fill="#047857"
        fontSize="24"
        fontWeight="800"
        letterSpacing="2"
        fontFamily="Arial, sans-serif"
      >
        PAID
      </text>
      <text
        x="614"
        y="243"
        textAnchor="middle"
        fill="#065f46"
        fontSize="13"
        fontWeight="600"
        fontFamily="Arial, sans-serif"
      >
        {formatDate(payout.actualPayoutDate)}
      </text>

      <ReceiptRow label="Member name" value={payout.memberName} y={290} height={72} />
      <ReceiptRow label="Member number" value={payout.memberNumber ?? "—"} y={370} />
      <ReceiptRow label="Phone" value={payout.memberPhone || "—"} y={434} />
      <ReceiptRow label="Payout turn" value={`Turn ${payout.turnNumber}`} y={498} />
      <ReceiptRow label="Payout amount" value={payout.expectedAmountLabel} y={562} height={76} emphasized />
      <ReceiptRow label="Scheduled date" value={formatDate(payout.scheduledDate)} y={646} />
      <ReceiptRow label="Paid date" value={formatDate(payout.actualPayoutDate)} y={710} />
      <ReceiptRow label="Transaction reference" value={payout.transactionRef} y={774} />

      <rect x="52" y="838" width="656" height="126" rx="10" fill="#f8fafc" stroke="#e2e8f0" />
      <text
        x="76"
        y="872"
        fill="#64748b"
        fontSize="16"
        fontWeight="600"
        fontFamily="Arial, sans-serif"
      >
        Notes
      </text>
      {noteLines.map((line, index) => (
        <text
          key={`${index}-${line}`}
          x="76"
          y={904 + index * 19}
          fill="#0f172a"
          fontSize="15"
          fontFamily="Arial, sans-serif"
        >
          {line}
        </text>
      ))}

      <path d="M52 994h656" stroke="#e2e8f0" strokeWidth="2" />
      <text
        x="52"
        y="1030"
        fill="#64748b"
        fontSize="14"
        fontFamily="Arial, sans-serif"
      >
        Issued by
      </text>
      <text
        x="52"
        y="1060"
        fill="#0f172a"
        fontSize="19"
        fontWeight="700"
        fontFamily="Arial, sans-serif"
      >
        Kameti Admin
      </text>
      <text
        x="708"
        y="1060"
        textAnchor="end"
        fill="#047857"
        fontSize="14"
        fontWeight="700"
        letterSpacing="1"
        fontFamily="Arial, sans-serif"
      >
        PAID IN FULL
      </text>
    </svg>
  );
});

export async function downloadReceiptPng(svgElement, filename) {
  if (!svgElement) {
    throw new Error("The receipt is not ready to download.");
  }

  const { width, height } = svgElement.viewBox.baseVal;
  const svgUrl = URL.createObjectURL(
    new Blob([new XMLSerializer().serializeToString(svgElement)], {
      type: "image/svg+xml;charset=utf-8",
    })
  );

  try {
    const image = new Image();
    await new Promise((resolve, reject) => {
      image.onload = resolve;
      image.onerror = () => reject(new Error("The receipt image could not be generated."));
      image.src = svgUrl;
    });

    const canvas = document.createElement("canvas");
    const scale = 2;
    canvas.width = width * scale;
    canvas.height = height * scale;
    const context = canvas.getContext("2d");
    if (!context) {
      throw new Error("Your browser could not prepare the receipt image.");
    }

    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);

    const link = document.createElement("a");
    link.href = canvas.toDataURL("image/png");
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
  } finally {
    URL.revokeObjectURL(svgUrl);
  }
}

export default PayoutReceipt;
