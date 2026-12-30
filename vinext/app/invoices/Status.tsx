const words: Record<string, string> = {
  open: "Open", overdue: "Overdue", paid: "Paid", void: "Void",
};

/** The key starts the badge's animation again when the status changes. */
export const Status = ({ of }: { of: string }) => (
  <span key={of} className={`status ${of}`}>{words[of]}</span>
);
