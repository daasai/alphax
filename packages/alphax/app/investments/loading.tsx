import { PageSkeleton } from "@/components/common/PageSkeleton";

export default function Loading() {
  return <PageSkeleton title="正在加载研究组合" cards={3} rows={8} />;
}
