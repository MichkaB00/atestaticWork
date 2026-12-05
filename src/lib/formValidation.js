export function localizeInvalidField(event) {
  const field = event.target;
  const { valueMissing, typeMismatch, tooShort } = field.validity;
  if (valueMissing) field.setCustomValidity('Заповніть це поле.');
  else if (typeMismatch) field.setCustomValidity('Введіть дійсну адресу електронної пошти.');
  else if (tooShort) field.setCustomValidity('Пароль має містити щонайменше 8 символів.');
}

export function clearFieldError(event) {
  event.target.setCustomValidity('');
}
