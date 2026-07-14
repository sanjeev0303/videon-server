const { createStorageBucket } = require('@oneminutecloud/storage-bucket');
const fs = require('fs');
const bucket = createStorageBucket({ apiKey: 'OMC_dd234fc3c2ca4535b9970820d9d0aad6_Xi6-6pvZsV9VqzABTN7mEQ_PXrEt_cyo7lG6WWAvRro' });

async function run() {
  try {
    fs.writeFileSync('test.txt', 'hello');
    const init = await bucket.initiateUpload({
      bucketId: '6f1c2046-65b8-45fb-ba66-b60ad3240582',
      filename: 'test.mp4',
      contentType: 'video/mp4',
      size: 5,
      duration: 1,
    });
    console.log('Init success:', init.uploadId);
    
    const part = init.parts[0];
    const res = await fetch(part.url, { method: 'PUT', body: fs.readFileSync('test.txt') });
    const etag = res.headers.get('etag');
    console.log('ETag received:', etag);
    
    // First try with quotes (as returned)
    try {
      await bucket.confirmUpload({
        bucketId: '6f1c2046-65b8-45fb-ba66-b60ad3240582',
        objectId: init.objectId,
        uploadId: init.uploadId,
        key: init.key,
        parts: [{ PartNumber: 1, ETag: etag }]
      });
      console.log('Confirm success with quotes!');
    } catch(e) {
      console.error('Confirm failed with quotes:', e.message);
      
      // Try without quotes
      await bucket.confirmUpload({
        bucketId: '6f1c2046-65b8-45fb-ba66-b60ad3240582',
        objectId: init.objectId,
        uploadId: init.uploadId,
        key: init.key,
        parts: [{ PartNumber: 1, ETag: etag.replace(/"/g, '') }]
      });
      console.log('Confirm success WITHOUT quotes!');
    }
  } catch (err) {
    console.error('error:', err.message);
  }
}
run();
