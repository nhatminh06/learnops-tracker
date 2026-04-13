import { syncGitHubData } from "@/lib/github"

export async function POST(request: Request) {
  try {
    const { username } = (await request.json()) as { username: string }

    if (!username || typeof username !== "string") {
      return Response.json(
        { error: "Username is required" },
        { status: 400 }
      )
    }

    const result = await syncGitHubData(username.trim())

    return Response.json({
      success: true,
      profile: result.profile,
      reposCount: result.reposCount,
    })
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to sync GitHub data"
    return Response.json({ error: message }, { status: 500 })
  }
}
