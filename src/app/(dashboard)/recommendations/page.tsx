import { generateRecommendations } from "@/lib/recommendations"
import { PageHeader } from "@/components/shared/page-header"
import { RecommendationsContent } from "./recommendations-content"

import type { Recommendation } from "@/types"

export default async function RecommendationsPage() {
  const recommendations: Recommendation[] = await generateRecommendations().catch(
    () => []
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Recommendations"
        description="Personalized suggestions based on your learning data"
      />
      <RecommendationsContent recommendations={recommendations} />
    </div>
  )
}
