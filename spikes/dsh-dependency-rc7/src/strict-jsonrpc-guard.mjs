export function assertJsonRpcStdoutLine(line) {
  let frame
  try { frame = JSON.parse(line) } catch { throw new Error('STDOUT_PROTOCOL_POLLUTION') }
  if (!frame || typeof frame !== 'object' || frame.jsonrpc !== '2.0') throw new Error('STDOUT_PROTOCOL_POLLUTION')
  if (!('id' in frame) && typeof frame.method !== 'string') throw new Error('STDOUT_PROTOCOL_POLLUTION')
  return frame
}
