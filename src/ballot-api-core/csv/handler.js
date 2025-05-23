import { DynamoDB } from 'aws-sdk';
import { performance } from 'perf_hooks';
import * as csvLib from '../lib/csv';

const processRecord = async (record) => {
  try {
    const start = performance.now();
    /** @type {import('../lib/csv').Task} */
    const task = DynamoDB.Converter.unmarshall(record.dynamodb && record.dynamodb.NewImage);

    console.log(`Processing task: [${JSON.stringify(task)}]`);

    await csvLib.processTask(task);
    console.log(
      `Task: [${task.taskId}] Type: [${task.type}] Payload: [${JSON.stringify(
        task.payload,
      )}] completed`,
    );

    console.log(`Operation took: [${performance.now() - start}] MS`);
  } catch (err) {
    console.error('Failed to process csv request', err);
  }
};

export const csvExportJob = async (event) => {
  console.log(`Received event: [${JSON.stringify(event)}]`);
  await Promise.all(event.Records.map(processRecord));
};
