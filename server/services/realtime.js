let _io = null;
function attachIo(io) { _io = io; }
function io() { return _io; }
function emitToAgents(event, payload) { if (_io) _io.to("agents").emit(event, payload); }
function emitToSession(sessionId, event, payload) {
  if (_io) _io.to(`session:${sessionId}`).emit(event, payload);
}
module.exports = { attachIo, io, emitToAgents, emitToSession };
