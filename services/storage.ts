import { supabase } from './apiService';

// Upload image to Supabase Storage
export const uploadImage = async (
  uri: string,
  bucket: string,
  path: string
): Promise<string | null> => {
  try {
    // Convert URI to blob
    const response = await fetch(uri);
    const blob = await response.blob();

    // Upload to Supabase Storage
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(path, blob, {
        contentType: 'image/jpeg',
        upsert: true,
      });

    if (error) {
      console.error('Error uploading image:', error);
      return null;
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from(bucket)
      .getPublicUrl(data.path);

    return publicUrl;
  } catch (error) {
    console.error('Error uploading image:', error);
    return null;
  }
};

// Delete image from Supabase Storage
export const deleteImage = async (bucket: string, path: string): Promise<boolean> => {
  try {
    const { error } = await supabase.storage
      .from(bucket)
      .remove([path]);

    if (error) {
      console.error('Error deleting image:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error deleting image:', error);
    return false;
  }
};

// Upload profile picture
export const uploadProfilePicture = async (
  uri: string,
  userId: number
): Promise<string | null> => {
  const path = `profiles/${userId}_${Date.now()}.jpg`;
  return await uploadImage(uri, 'images', path);
};

// Upload post image
export const uploadPostImage = async (
  uri: string,
  postId: number
): Promise<string | null> => {
  const path = `posts/${postId}_${Date.now()}.jpg`;
  return await uploadImage(uri, 'images', path);
};

// Update student profile with new avatar
export const updateStudentAvatar = async (
  userId: number,
  avatarUrl: string
): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('students')
      .update({ avatar: avatarUrl })
      .eq('id', userId);

    if (error) {
      console.error('Error updating student avatar:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error updating student avatar:', error);
    return false;
  }
};

// Update post with new image
export const updatePostImage = async (
  postId: number,
  imageUrl: string
): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('posts')
      .update({ image_url: imageUrl })
      .eq('id', postId);

    if (error) {
      console.error('Error updating post image:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error updating post image:', error);
    return false;
  }
};
