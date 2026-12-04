"use client";

import { useState } from "react";

type AccountAvatarProps = {
  src?: string | null;
  initials: string;
  className?: string;
  imageClassName?: string;
};

export function AccountAvatar({
  src,
  initials,
  className,
  imageClassName,
}: AccountAvatarProps) {
  const [failed, setFailed] = useState(false);
  const showImage = Boolean(src) && !failed;

  return (
    <div className={className}>
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src!}
          alt=""
          className={imageClassName}
          onError={() => setFailed(true)}
        />
      ) : (
        initials
      )}
    </div>
  );
}