var listeners = {};

HandTracking = function(canvas_width, canvas_height) {
  var video = document.getElementById("depth");
  var previewCanvas = document.getElementById("cameraPreview");
  var previewCtx = previewCanvas ? previewCanvas.getContext("2d") : null;
  var statusEl = document.getElementById("cameraStatus");
  var self = this;

  this.canvas_width = canvas_width;
  this.canvas_height = canvas_height;
  this.mirror = true;
  this.active = false;
  this.handPresent = false;
  this.hands = null;
  this.previewResults = null;
  this.lastHandMoveTime = 0;

  if (typeof Hands === 'undefined') {
    console.error("MediaPipe Hands not loaded.");
    return;
  }

  this.hands = new Hands({
    locateFile: function(file) {
      return 'https://cdn.jsdelivr.net/npm/@mediapipe/hands/' + file;
    }
  });

  this.hands.setOptions({
    maxNumHands: 1,
    modelComplexity: 1,
    minDetectionConfidence: 0.5,
    minTrackingConfidence: 0.5
  });

  this.hands.onResults(function(results) {
    self.active = true;
    self.previewResults = results;

    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
      self.handPresent = true;
      self.lastHandMoveTime = Date.now();
      var landmarks = results.multiHandLandmarks[0];
      var indexTip = landmarks[8];
      var x, y;

      if (self.mirror) {
        x = (1.0 - indexTip.x) * self.canvas_width;
      } else {
        x = indexTip.x * self.canvas_width;
      }
      y = indexTip.y * self.canvas_height;

      self.dispatchEvent('handmove', { x: x, y: y });
    } else {
      self.handPresent = false;
    }
  });

  function startCamera() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      console.error("getUserMedia not supported in this browser.");
      return;
    }
    navigator.mediaDevices.getUserMedia({
      video: {
        width: { ideal: 320 },
        height: { ideal: 240 },
        facingMode: "user"
      },
      audio: false
    })
    .then(function(stream) {
      video.srcObject = stream;
      video.play();
      if (previewCanvas) previewCanvas.style.display = "block";
      if (statusEl) {
        statusEl.style.display = "block";
        statusEl.textContent = "CAMERA: ON";
        statusEl.style.color = "#00ff00";
      }
    })
    .catch(function(err) {
      console.error("Camera access denied or error:", err);
      if (statusEl) {
        statusEl.style.display = "block";
        statusEl.textContent = "CAMERA: DENIED";
        statusEl.style.color = "#ff0000";
      }
    });
  }

  startCamera();

  this.processing = false;

  this.tick = function() {
    if (self.processing) return;
    if (self.hands && video.readyState >= 3) {
      self.processing = true;
      var result = self.hands.send({ image: video });
      if (result && typeof result.then === 'function') {
        result.then(function() { self.processing = false; })
              .catch(function(err) { self.processing = false; console.error(err); });
      } else {
        self.processing = false;
      }
    }
    self.drawPreview();
    self.updateStatus();
  };

  this.drawPreview = function() {
    if (!previewCtx || !video.videoWidth || !self.previewResults) return;

    previewCtx.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
    previewCtx.save();
    if (self.mirror) {
      previewCtx.translate(previewCanvas.width, 0);
      previewCtx.scale(-1, 1);
    }
    previewCtx.drawImage(video, 0, 0, previewCanvas.width, previewCanvas.height);
    previewCtx.restore();

    if (self.previewResults.multiHandLandmarks) {
      for (var i = 0; i < self.previewResults.multiHandLandmarks.length; i++) {
        var mirrored = self.mirror ? mirrorLandmarks(self.previewResults.multiHandLandmarks[i]) : self.previewResults.multiHandLandmarks[i];
        if (typeof drawConnectors !== 'undefined') {
          drawConnectors(previewCtx, mirrored, HAND_CONNECTIONS, { color: '#00ff00', lineWidth: 2 });
        }
        if (typeof drawLandmarks !== 'undefined') {
          drawLandmarks(previewCtx, mirrored, { color: '#ffffff', lineWidth: 1, radius: 2 });
        }
      }
    }
  };

  function mirrorLandmarks(landmarks) {
    return landmarks.map(function(lm) {
      return { x: 1 - lm.x, y: lm.y, z: lm.z };
    });
  }

  this.updateStatus = function() {
    if (!statusEl) return;
    if (self.handPresent) {
      statusEl.textContent = "HAND: TRACKED";
      statusEl.style.color = "#00ff00";
    } else if (self.active) {
      statusEl.textContent = "HAND: SEARCHING";
      statusEl.style.color = "#ffff00";
    } else {
      statusEl.textContent = "CAMERA: ON";
      statusEl.style.color = "#00ff00";
    }
  };

  this.addEventListener = function(type, listener) {
    if (listeners[type] === undefined) {
      listeners[type] = [];
    }
    if (listeners[type].indexOf(listener) === -1) {
      listeners[type].push(listener);
    }
  };

  this.removeEventListener = function(type, listener) {
    var index = listeners[type] ? listeners[type].indexOf(listener) : -1;
    if (index !== -1) {
      listeners[type].splice(index, 1);
    }
  };

  this.removeAllEventListeners = function() {
    listeners = {};
  };

  this.dispatchEvent = function(type, event) {
    var listenerArray = listeners[type];
    if (!listenerArray) return;
    event.target = this;
    var array = listenerArray.slice();
    for (var i = 0, l = array.length; i < l; i++) {
      array[i].call(this, event);
    }
  };
};
