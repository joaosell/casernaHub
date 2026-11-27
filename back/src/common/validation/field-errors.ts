import {
  BadRequestException,
  ConflictException,
  type ValidationPipeOptions,
} from '@nestjs/common';
import type { ValidationError } from 'class-validator';

export type FieldErrors = Record<string, string[]>;

export function invalidFieldsException(errors: FieldErrors) {
  return new BadRequestException({
    statusCode: 400,
    error: 'Bad Request',
    message: 'Dados inválidos',
    errors,
  });
}

export function conflictingFieldsException(errors: FieldErrors) {
  return new ConflictException({
    statusCode: 409,
    error: 'Conflict',
    message: 'Dados já cadastrados',
    errors,
  });
}

function toFieldErrors(
  errors: ValidationError[],
  parentPath?: string,
  result: FieldErrors = {},
): FieldErrors {
  for (const error of errors) {
    const path = parentPath
      ? `${parentPath}.${error.property}`
      : error.property;

    if (error.constraints) {
      result[path] = Object.entries(error.constraints).map(([rule, message]) =>
        rule === 'whitelistValidation' ? 'Campo não permitido' : message,
      );
    }
    if (error.children?.length) {
      toFieldErrors(error.children, path, result);
    }
  }
  return result;
}

export const validationPipeOptions: ValidationPipeOptions = {
  whitelist: true,
  forbidNonWhitelisted: true,
  transform: true,
  stopAtFirstError: true,
  exceptionFactory: (errors) => invalidFieldsException(toFieldErrors(errors)),
};
