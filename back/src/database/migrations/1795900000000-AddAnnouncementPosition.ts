import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddAnnouncementPosition1795900000000
  implements MigrationInterface
{
  name = 'AddAnnouncementPosition1795900000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "announcements" ADD "position" integer NOT NULL DEFAULT 0`,
    );
    // Preserva a ordem exibida hoje: avisos por id desc, regras por id asc.
    await queryRunner.query(
      `UPDATE "announcements" a SET "position" = s.pos
       FROM (
         SELECT "id", ROW_NUMBER() OVER (ORDER BY "id" DESC) - 1 AS pos
         FROM "announcements" WHERE "type" = 'announcement'
       ) s
       WHERE a."id" = s."id"`,
    );
    await queryRunner.query(
      `UPDATE "announcements" a SET "position" = s.pos
       FROM (
         SELECT "id", ROW_NUMBER() OVER (ORDER BY "id" ASC) - 1 AS pos
         FROM "announcements" WHERE "type" = 'rule'
       ) s
       WHERE a."id" = s."id"`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "announcements" DROP COLUMN "position"`,
    );
  }
}
