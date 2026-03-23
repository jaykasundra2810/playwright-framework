async function globalTeardown(): Promise<void> {
  console.log('Running global teardown...');

  // Add any cleanup logic here, for example:
  // - Archive HTML report to a timestamped folder
  // - Delete temporary files created during tests
  // - Send test summary to Slack/Teams webhook
  // - Upload traces to external storage for failed tests

  console.log('Global teardown completed.');
}

export default globalTeardown;