import { applyDecorators, SetMetadata } from '@nestjs/common';
import { ApiForbiddenResponse } from '@nestjs/swagger';
import { STAFF_ONLY_KEY } from '../auth.constants';

export const StaffOnly = () =>
  applyDecorators(
    SetMetadata(STAFF_ONLY_KEY, true),
    ApiForbiddenResponse({
      description: 'Apenas moderadores e administradores.',
    }),
  );
