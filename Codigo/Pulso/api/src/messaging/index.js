const connection = require('./amqpConnection');
const { publish, publishOrRun } = require('./publisher');
const { registerConsumer } = require('./consumer');
const { JOB_QUEUES, EVENT_QUEUES } = require('./queues');
const { emitEvent, emitEventSafely, registerEventConsumers } = require('./events');

module.exports = {
    start: connection.connect,
    stop: connection.close,
    getStatus: connection.getStatus,
    isReady: connection.isReady,
    publish,
    publishOrRun,
    registerConsumer,
    emitEvent,
    emitEventSafely,
    registerEventConsumers,
    JOB_QUEUES,
    EVENT_QUEUES,
};
