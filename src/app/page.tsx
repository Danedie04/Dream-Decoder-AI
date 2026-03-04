import dynamic from "next/dynamic";

// Three.js needs browser APIs — disable SSR
const DreamDecoder = dynamic(() => import("@/components/DreamDecoder"), { ssr: false });

export default function Page() {
  return <DreamDecoder />;
}
