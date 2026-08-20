export class RunScopedClient {
  #sessionId
  constructor(client) { this.client = client }
  async prompt(sessionId, content) {
    if (this.#sessionId !== undefined && this.#sessionId !== sessionId) throw new Error('CROSS_RUN_SESSION_DENIED')
    this.#sessionId ??= sessionId
    return this.client.prompt(sessionId, content)
  }
}
