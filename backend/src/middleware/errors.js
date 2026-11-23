export function asyncRoute(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  let status = error.status || 500;
  let message = error.message || 'حدث خطأ غير متوقع';
  if (error.name === 'ValidationError' || error.name === 'StrictModeError') {
    status = 400;
    message = error.message;
  } else if (error.name === 'VersionError') {
    status = 409;
    message = 'تم تعديل سجل الموظف. يرجى إعادة تحميله والمحاولة مرة أخرى';
  } else if (error.code === 11000) {
    status = 409;
    message = 'القيمة مسجلة بالفعل';
  } else if (error.name === 'MulterError') {
    status = 400;
    message = error.code === 'LIMIT_FILE_SIZE' ? 'حجم الصورة يتجاوز ٥ ميجابايت' : 'تعذر رفع الصورة';
  }
  res.status(status).json({ error: message });
}
