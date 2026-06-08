const state = {
  lastPayload: null,
  lastResult: null,
  lastPdfPath: null,
  lastPdfFile: null,
};

function setPayload(payload) {
  state.lastPayload = payload;
}

function getPayload() {
  return state.lastPayload;
}

function setResult(result) {
  state.lastResult = result;
}

function getResult() {
  return state.lastResult;
}

function setPdf({ filePath, fileName }) {
  state.lastPdfPath = filePath;
  state.lastPdfFile = fileName;
}

function getPdfPath() {
  return state.lastPdfPath;
}

function getPdfFile() {
  return state.lastPdfFile;
}

module.exports = {
  setPayload,
  getPayload,
  setResult,
  getResult,
  setPdf,
  getPdfPath,
  getPdfFile,
};
