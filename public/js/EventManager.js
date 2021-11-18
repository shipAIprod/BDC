const actions = {
  newActive: 'setNewActivePoll',
  change: 'updatePollSettings',
  results: 'setResults',
  feedback: 'setFeedback'
};

function EventManager(resourceType) {
  this.socket = new ReconnectingWebSocket(webSocketURL, null, {
    maxReconnectInterval: 5000
  });
  this.ready = false;
  this.registered = false;
  this.events = [];
  this.activeInstances = [];
  this.pendingOperations = [];
  this.errorCallback = null;
  this.reconnectCallback = null;
  this.eventActions = {};

  this._watchConnection();
}

EventManager.prototype._watchConnection = function() {
  var self = this;
  this.socket.addEventListener('open', function (event)  {
    console.log('Client connected', event);
    self.ready = true;
    self._runPendingOperations();
    if(!self.registered) {
      // Re-register
      const instances = self.activeInstances;
      self.activeInstances = [];
      self._register(instances);
      self.reconnectCallback && self.reconnectCallback();
    }
  });

  this.socket.addEventListener('close', function (event) {
    console.log('Client disconnected', event);
    self.ready = false;
    self.registered = false;
  });

  this.socket.addEventListener('error', function (event) {
    console.log('WSS error', event);
  });

  this.socket.addEventListener('message', function (event) {
    console.log('on Message', event);
    const data = JSON.parse(event.data);
    (data || {}).action &&
    self.eventActions[data.action](data.payload);
  });
};

EventManager.prototype.on = function(type, cb) {
  if (type === 'error' && typeof cb === 'function') {
    this.errorCallback = cb;
  } else if (type === 'reconnect' && typeof cb === 'function') {
    this.reconnectCallback = cb;
  }
};

EventManager.prototype.addFilters = function(instances) {
  if (!instances || !Array.isArray(instances)) {
    throw new Error('Missing instances');
  }
  if (!this.ready) {
    return this._pendingOperation('addFilters', instances);
  }
  this._register(instances);
};

EventManager.prototype.removeFilters = function(instances) {
  if (!instances || !Array.isArray(instances)) {
    throw new Error('Missing instances');
  }
  if (!this.ready) {
    return this._pendingOperation('removeFilters', instances);
  }
  this._register(instances, true);
};

EventManager.prototype.listen = function(events) {
  if (!events || !Array.isArray(events)) {
    throw new Error('Missing events');
  }
  this.events = events;
  for (var i = 0; i < events.length; ++i) {
    if (!events[i].name ||
      typeof events[i].name !== 'string' ||
      !events[i].callback ||
      typeof events[i].callback !== 'function') {
      console.log('Event info incomplete');
      continue;
    }
    this.eventActions[actions[events[i].name]] = events[i].callback;
  }
};

EventManager.prototype._register = function(instances, remove) {
  instances = instances || [];
  if(!instances.length) return;
  if(remove) {
    this.client.emit('deregister', instances);
    for(var i = 0; i < instances.length; ++i) {
      for(var j = 0; j < this.activeInstances.length; ++j) {
        if(instances[i] === this.activeInstances[j]) {
          this.activeInstances.splice(j, 1);
          break;
        }
      }
    }
  } else {
    for (const instance of instances) {
      this.socket.send(JSON.stringify({
        action: 'join',
        groupName: '/poll:' + instance
      }));
    }
    this.activeInstances = this.activeInstances.concat(instances);
  }
  this.registered = true;
};

EventManager.prototype._pendingOperation = function(operation, parameters) {
  this.pendingOperations.push({
    name: operation,
    arguments: parameters
  });
};

EventManager.prototype._runPendingOperations = function() {
  var operation = null;
  while (this.pendingOperations.length) {
    operation = this.pendingOperations.pop();
    if (typeof this[operation.name] !== 'function') {
      throw new Error('operation not defined');
    }
    this[operation.name](operation.arguments);
  }
};
