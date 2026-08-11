import { PageSkeleton } from "@/components/common/PageSkeleton";

export default function Loading() {
  return <PageSkeleton title="正在加载调仓研究" cards={0} rows={5} />;
}
