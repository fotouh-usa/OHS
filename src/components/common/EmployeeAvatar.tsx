// ============================================================================
// Employee Photo & Initials Fallback Avatar Component
// نمایش تصویر بارگذاری‌شده پرسنل با جایگزین حرف اول نام (بدون لینک خارجی شکننده)
// ============================================================================

import React, { useEffect, useState } from 'react';

interface EmployeeAvatarProps {
  src?: string;
  firstName: string;
  lastName: string;
  sizeClass?: string;
  shapeClass?: string;
  borderClass?: string;
  textSizeClass?: string;
}

export const EmployeeAvatar: React.FC<EmployeeAvatarProps> = ({
  src,
  firstName,
  lastName,
  sizeClass = 'w-10 h-10',
  shapeClass = 'rounded-full',
  borderClass = 'border border-slate-200',
  textSizeClass = 'text-xs'
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [src]);

  const initials = `${(firstName || '').trim().charAt(0)}${(lastName || '').trim().charAt(0) ? '‌' + (lastName || '').trim().charAt(0) : ''}`.trim() || 'پ';

  if (src && !imgFailed) {
    return (
      <img
        src={src}
        alt={`${firstName} ${lastName}`}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`${sizeClass} ${shapeClass} ${borderClass} object-cover shrink-0 bg-slate-100`}
      />
    );
  }

  return (
    <div
      className={`${sizeClass} ${shapeClass} ${borderClass} bg-slate-800 text-white font-bold ${textSizeClass} flex items-center justify-center shrink-0 select-none`}
      aria-label={`${firstName} ${lastName}`}
    >
      {initials}
    </div>
  );
};
