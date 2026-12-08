export interface CloudinaryUploadResult {
  url: string;
  resourceType: 'image' | 'video' | 'raw' | string;
}

const CLOUDINARY_FREE_MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB
const CLOUDINARY_FREE_MAX_VIDEO_BYTES = 100 * 1024 * 1024; // 100 MB
const CHUNK_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB chunks (>= 5 MB required by Cloudinary)

function sanitizeCloudName(raw: string): string {
  return raw
    .replace(/\s*\([^)]*\)/g, '') // Strip "(Test)" if copied from dashboard dropdown
    .trim();
}

export function getCloudinaryConfig(): { cloudName: string; uploadPreset: string } {
  const envCloud = sanitizeCloudName(process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || '');
  const envPreset = (process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || '').trim();

  if (envCloud && envPreset) {
    return { cloudName: envCloud, uploadPreset: envPreset };
  }

  if (typeof window !== 'undefined') {
    const savedCloud = sanitizeCloudName(localStorage.getItem('rudra_cloudinary_cloud') || '');
    const savedPreset = (localStorage.getItem('rudra_cloudinary_preset') || '').trim();
    if (savedCloud && savedPreset) {
      return { cloudName: savedCloud, uploadPreset: savedPreset };
    }
  }

  return { cloudName: '', uploadPreset: '' };
}

export function isCloudinaryConfigured(): boolean {
  const { cloudName, uploadPreset } = getCloudinaryConfig();
  return Boolean(cloudName && uploadPreset);
}

/**
 * Optimizes Cloudinary delivery URLs:
 * - Videos (.MOV / .HEVC / .MP4) -> forced H.264 MP4 (`f_mp4,vc_h264,q_auto`) for universal laptop & mobile playback
 * - Images -> `f_auto,q_auto`
 */
function formatDeliveryUrl(secureUrl: string, resourceType: string): string {
  if (resourceType === 'video' && secureUrl.includes('/video/upload/')) {
    const withTransform = secureUrl.replace(
      '/video/upload/',
      '/video/upload/f_mp4,vc_h264,q_auto/'
    );
    return withTransform.replace(/\.(mov|quicktime|avi|mkv|webm|mp4)$/i, '.mp4');
  }

  if (resourceType === 'image' && secureUrl.includes('/image/upload/')) {
    return secureUrl.replace('/image/upload/', '/image/upload/f_auto,q_auto/');
  }

  return secureUrl;
}

/**
 * Compresses large property images (> 1.5 MB) in-browser before uploading
 * so property uploads finish quickly and always stay well within Cloudinary's 10 MB image cap.
 */
async function compressImageIfNeeded(file: File): Promise<File> {
  if (!file.type.startsWith('image/') || file.size <= 1.5 * 1024 * 1024) {
    return file;
  }

  return new Promise((resolve) => {
    const img = new window.Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const maxDim = 2000;
      let { width, height } = img;

      if (width > maxDim || height > maxDim) {
        if (width >= height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(file);
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (!blob || blob.size >= file.size) {
            resolve(file);
            return;
          }
          const cleanName = file.name.replace(/\.[^.]+$/, '') + '.jpg';
          resolve(new File([blob], cleanName, { type: 'image/jpeg' }));
        },
        'image/jpeg',
        0.88
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
}

function sendXhrChunk(
  endpoint: string,
  formData: FormData,
  headers: Record<string, string>,
  onChunkProgress: (loadedRatio: number) => void
): Promise<any> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', endpoint, true);

    Object.entries(headers).forEach(([k, v]) => {
      xhr.setRequestHeader(k, v);
    });

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0) {
        onChunkProgress(event.loaded / event.total);
      }
    };

    xhr.onload = () => {
      try {
        const data = JSON.parse(xhr.responseText || '{}');
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve(data);
        } else {
          reject(
            new Error(
              data?.error?.message ||
                `Cloudinary rejected the upload (HTTP ${xhr.status}). Ensure your Cloud Name is exact and the preset Signing Mode is set to Unsigned.`
            )
          );
        }
      } catch {
        reject(new Error(`Unexpected response from Cloudinary (HTTP ${xhr.status}).`));
      }
    };

    xhr.onerror = () => {
      reject(
        new Error(
          'Connection blocked or rejected by Cloudinary. Double-check your Cloud Name (e.g. "ebkatouf", without "(Test)"), ensure your Upload Preset is set to "Unsigned", and confirm file size is under 100 MB.'
        )
      );
    };

    xhr.send(formData);
  });
}

/**
 * Uploads images or videos directly from the browser to Cloudinary.
 * - Does NOT send `folder` param (compatible with Cloudinary Dynamic Folders unsigned presets)
 * - Auto-compresses large property photos in-browser
 * - Uses reliable 10 MB chunked upload (`X-Unique-Upload-Id` + `Content-Range`) for videos > 20 MB
 */
export async function uploadToCloudinary(
  rawFile: File,
  onProgress?: (percent: number) => void
): Promise<CloudinaryUploadResult> {
  const { cloudName, uploadPreset } = getCloudinaryConfig();

  if (!cloudName || !uploadPreset) {
    throw new Error(
      'Cloudinary is not configured yet. Enter your Cloud Name and Unsigned Preset Name first.'
    );
  }

  const isVideo = rawFile.type.startsWith('video/') || /\.(mp4|mov|webm|avi|mkv)$/i.test(rawFile.name);
  const file = isVideo ? rawFile : await compressImageIfNeeded(rawFile);

  if (isVideo && file.size > CLOUDINARY_FREE_MAX_VIDEO_BYTES) {
    const mb = (file.size / (1024 * 1024)).toFixed(1);
    throw new Error(
      `"${file.name}" is ${mb} MB (Cloudinary Free Tier limit is 100 MB). Solution: Upload the video to YouTube as "Unlisted" (no size limit) and paste the YouTube link in Option B / URL box, OR compress to MP4 under 100 MB.`
    );
  }

  if (!isVideo && file.size > CLOUDINARY_FREE_MAX_IMAGE_BYTES) {
    const mb = (file.size / (1024 * 1024)).toFixed(1);
    throw new Error(
      `"${file.name}" is ${mb} MB. Maximum image size is 10 MB.`
    );
  }

  const resourceSegment = isVideo ? 'video' : 'image';
  const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/${resourceSegment}/upload`;

  // Use reliable single-request upload for <= 20 MB, and chunked upload for 20 MB - 100 MB
  if (file.size <= 20 * 1024 * 1024) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', uploadPreset);

    const data = await sendXhrChunk(endpoint, formData, {}, (ratio) => {
      if (onProgress) onProgress(Math.min(99, Math.round(ratio * 100)));
    });

    if (!data?.secure_url) {
      throw new Error('Cloudinary did not return a valid file URL.');
    }

    if (onProgress) onProgress(100);
    return {
      url: formatDeliveryUrl(data.secure_url, data.resource_type || resourceSegment),
      resourceType: data.resource_type || resourceSegment,
    };
  }

  // Chunked upload for 20 MB - 100 MB files
  const totalChunks = Math.ceil(file.size / CHUNK_SIZE_BYTES);
  const uniqueUploadId = `rudra-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  let finalData: any = null;

  for (let i = 0; i < totalChunks; i++) {
    const start = i * CHUNK_SIZE_BYTES;
    const end = Math.min(start + CHUNK_SIZE_BYTES, file.size);
    const chunkBlob = file.slice(start, end);

    const formData = new FormData();
    formData.append('file', chunkBlob, file.name);
    formData.append('upload_preset', uploadPreset);

    const contentRange = `bytes ${start}-${end - 1}/${file.size}`;
    finalData = await sendXhrChunk(
      endpoint,
      formData,
      {
        'X-Unique-Upload-Id': uniqueUploadId,
        'Content-Range': contentRange,
      },
      (chunkRatio) => {
        if (onProgress) {
          const overall = ((i + chunkRatio) / totalChunks) * 100;
          onProgress(Math.min(99, Math.round(overall)));
        }
      }
    );
  }

  if (!finalData?.secure_url) {
    throw new Error('Chunked upload finished without a valid file URL.');
  }

  if (onProgress) onProgress(100);
  return {
    url: formatDeliveryUrl(finalData.secure_url, finalData.resource_type || resourceSegment),
    resourceType: finalData.resource_type || resourceSegment,
  };
}
