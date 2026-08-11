import { PageSkeleton } from "@/components/common/PageSkeleton";

export default function Loading() {
  return <PageSkeleton title="正在加载研究" cards={2} rows={5} />;
}
