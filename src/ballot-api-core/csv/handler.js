const { DynamoDB } = require('aws-sdk');
const { performance } = require('perf_hooks');
const csvLib = require('../lib/csv');

const processRecord = async (record) => {
  try {
    const start = performance.now();
    /** @type {import('../lib/csv').Task} */
    const task = DynamoDB.Converter.unmarshall(record.dynamodb?.NewImage);

    console.log(`Processing task: [${JSON.stringify(task)}]`);

    await csvLib.processTask(task);
    console.log(
      `Task: [${task.taskId}] Type: [${task.type}] Payload: [${JSON.stringify(
        task.payload
      )}] completed`
    );

    console.log(`Operation took: [${performance.now() - start}] MS`);
  } catch (err) {
    console.error('Failed to process csv request', err);
  }
};

exports.csvExportJob = async (event) => {
  console.log(`Received event: [${JSON.stringify(event)}]`);
  await Promise.all(event.Records.map(processRecord));
};