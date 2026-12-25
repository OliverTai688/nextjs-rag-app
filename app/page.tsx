import RagApp from "@/components/rag-app";
import { demoOpen } from "@/lib/demo";

export default function Page() {
  return <RagApp open={demoOpen()} />;
}
