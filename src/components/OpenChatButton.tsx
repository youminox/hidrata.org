"use client";

export default function OpenChatButton({
  label = "Preguntar al Asesor IA",
  className = "btn btn-lime",
}: {
  label?: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new CustomEvent("hidrata:open-chat"))}
      className={className}
      data-magnetic
    >
      {label}
    </button>
  );
}
