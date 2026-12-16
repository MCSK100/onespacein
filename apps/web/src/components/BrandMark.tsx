/** Product/tenant logo: graduation cap over an open book. Falls back to the default LMS mark. */
export default function BrandMark({ className = "h-9 w-9", src = "/logo.svg" }: { className?: string; src?: string }) {
  return (
    <img
      src={src || "/logo.svg"}
      alt=""
      aria-hidden="true"
      draggable={false}
      className={`${className} shrink-0 rounded-[24%] shadow-sm`}
    />
  );
}
