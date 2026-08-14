import { PageSkeleton } from "@/components/common/PageSkeleton";

export default function Loading() {
  return <PageSkeleton title="正在加载历史记录" cards={0} rows={10} />;
}
