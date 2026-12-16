/** Product logo (public/logo.svg): graduation cap over an open book on the LMS indigo gradient. */
export default function BrandMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <img
      src="/logo.svg"
      alt=""
      aria-hidden="true"
      draggable={false}
      className={`${className} shrink-0 rounded-[24%] shadow-sm`}
    />
  );
}
