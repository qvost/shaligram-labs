export const markPath = "/brand/shaligram-lines-clean-mark-only.svg";

export function LabMark({ className = "" }: { className?: string }) {
  return (
    <img
      className={`lab-mark ${className}`}
      src={markPath}
      width={460}
      height={460}
      alt=""
    />
  );
}
