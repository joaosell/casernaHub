import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUploadsAndAvatar1795800000000 implements MigrationInterface {
  name = 'AddUploadsAndAvatar1795800000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "uploads" ("id" SERIAL NOT NULL, "data" bytea NOT NULL, "mime_type" character varying(100) NOT NULL, "size" integer NOT NULL, "user_id" integer, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_uploads" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `ALTER TABLE "uploads" ADD CONSTRAINT "FK_uploads_user_id" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD "avatar_url" character varying(500)`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "avatar_url"`);
    await queryRunner.query(
      `ALTER TABLE "uploads" DROP CONSTRAINT "FK_uploads_user_id"`,
    );
    await queryRunner.query(`DROP TABLE "uploads"`);
  }
}
