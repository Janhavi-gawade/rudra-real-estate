export interface CloudinaryUploadResult {
  url: string;
  resourceType: 'image' | 'video' | 'raw' | string;
}

export function getCloudinaryConfig(): { cloudName: string; uploadPreset: string } {
  const envCloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim() || '';
  const envPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET?.trim() || '';

  if (envCloud && envPreset) {
    return { cloudName: envCloud, uploadPreset: envPreset };
  }

  if (typeof window !== 'undefined') {
    const savedCloud = localStorage.getItem('rudra_cloudinary_cloud')?.trim() || '';
    const savedPreset = localStorage.getItem('rudra_cloudinary_preset')?.trim() || '';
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
 * Uploads directly from the browser to Cloudinary, bypassing Vercel's 4.5 MB serverless payload limit
 * and supporting progress callbacks up to 100 MB (free tier).
 */
export function uploadToCloudinary(
  file: File,
  onProgress?: (percent: number) => void
): Promise<CloudinaryUploadResult> {
  return new Promise((resolve, reject) => {
    const { cloudName, uploadPreset } = getCloudinaryConfig();

    if (!cloudName || !uploadPreset) {
      reject(
        new Error(
          'Cloudinary is not configured yet. Set NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME and NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET.'
        )
      );
      return;
    }

    const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/auto/upload`;
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', uploadPreset);
    formData.append('folder', 'rudra-real-estate');

    const xhr = new XMLHttpRequest();
    xhr.open('POST', endpoint, true);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        const pct = Math.min(99, Math.round((event.loaded / event.total) * 100));
        onProgress(pct);
      }
    };

    xhr.onload = () => {
      try {
        const data = JSON.parse(xhr.responseText || '{}');
        if (xhr.status >= 200 && xhr.status < 300 && data.secure_url) {
          if (onProgress) onProgress(100);
          resolve({
            url: formatDeliveryUrl(data.secure_url, data.resource_type),
            resourceType: data.resource_type,
          });
        } else {
          reject(
            new Error(
              data?.error?.message ||
                `Cloudinary upload failed (HTTP ${xhr.status}). Check your Cloud Name and Unsigned Upload Preset.`
            )
          );
        }
      } catch {
        reject(new Error(`Unexpected response from Cloudinary (HTTP ${xhr.status}).`));
      }
    };

    xhr.onerror = () => {
      reject(new Error('Network error while uploading directly to Cloudinary.'));
    };

    xhr.send(formData);
  });
}
