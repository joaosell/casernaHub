import { applyDecorators, SetMetadata } from '@nestjs/common';
import { ApiForbiddenResponse } from '@nestjs/swagger';
import { ADMIN_ONLY_KEY } from '../auth.constants';

export const AdminOnly = () =>
  applyDecorators(
    SetMetadata(ADMIN_ONLY_KEY, true),
    ApiForbiddenResponse({
      description: 'Apenas administradores.',
    }),
  );
