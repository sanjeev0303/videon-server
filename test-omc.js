const { createStorageBucket } = require('@oneminutecloud/storage-bucket');
const bucket = createStorageBucket({ apiKey: 'OMC_dd234fc3c2ca4535b9970820d9d0aad6_Xi6-6pvZsV9VqzABTN7mEQ_PXrEt_cyo7lG6WWAvRro' });

async function run() {
  try {
    const init = await bucket.initiateUpload({
      bucketId: '6f1c2046-65b8-45fb-ba66-b60ad3240582',
      filename: 'test.mp4',
      contentType: 'video/mp4',
      size: 1024,
      duration: 10,
    });
    console.log('init:', init);
    
    // try to confirm immediately
    await bucket.confirmUpload({
      bucketId: '6f1c2046-65b8-45fb-ba66-b60ad3240582',
      objectId: init.objectId,
      uploadId: init.uploadId,
      key: init.key,
      parts: [{ PartNumber: 1, ETag: 'dummy' }]
    });
  } catch (err) {
    console.error('error:', err.message);
  }
}
run();
