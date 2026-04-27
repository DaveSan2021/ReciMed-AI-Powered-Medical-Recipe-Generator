import React, { useState } from 'react';
import { Upload, Button } from 'antd';
import type { UploadFile, UploadProps } from 'antd';
import ImgCrop from 'antd-img-crop';
import type { RcFile } from 'antd/es/upload';

interface ImageUploadComponentProps {
  onComplete?: (results: File[], hasUploaded: boolean) => void;
}

function ImageUploadComponent({ onComplete }: ImageUploadComponentProps) {
  const [fileList, setFileList] = useState<UploadFile[]>([]);

  const handleSubmitImages = () => {
    const files: File[] = fileList
      .map((file) => file.originFileObj)
      .filter((f): f is RcFile => !!f)
      .map((rcFile) => {
        // RcFile already extends File, but we can wrap to ensure compatibility
        return new File([rcFile], rcFile.name, { type: rcFile.type });
      });
    const hasUploaded = files.length > 0;
    onComplete?.(files, hasUploaded);
  };

  const onChange: UploadProps['onChange'] = ({ fileList: newFileList }) => {
    setFileList(newFileList);
  };

  const onPreview = async (file: UploadFile) => {
    let src = file.url as string;
    if (!src && file.originFileObj) {
      src = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.readAsDataURL(file.originFileObj as RcFile);
        reader.onload = () => resolve(reader.result as string);
      });
    }
    const image = new Image();
    image.src = src;
    const imgWindow = window.open(src);
    imgWindow?.document.write(image.outerHTML);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
      <ImgCrop rotationSlider>
        <Upload
          listType="picture-card"
          fileList={fileList}
          onChange={onChange}
          onPreview={onPreview}
        >
          {fileList.length < 5 && '+ Upload'}
        </Upload>
      </ImgCrop>
      <Button onClick={handleSubmitImages}>Submit Images</Button>
    </div>
  );
}

export default ImageUploadComponent;
