import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1795707079198 implements MigrationInterface {
  name = 'InitialSchema1795707079198';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."user_type" AS ENUM('member', 'moderator', 'admin')`,
    );
    await queryRunner.query(
      `CREATE TABLE "users" ("id" SERIAL NOT NULL, "name" character varying(255) NOT NULL, "username" character varying(30) NOT NULL, "email" character varying(255) NOT NULL, "password" character varying(255) NOT NULL, "type" "public"."user_type" NOT NULL DEFAULT 'member', "bio" text, "suspended_at" TIMESTAMP WITH TIME ZONE, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_users_username" UNIQUE ("username"), CONSTRAINT "UQ_users_email" UNIQUE ("email"), CONSTRAINT "PK_users" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."announcement_type" AS ENUM('rule', 'announcement')`,
    );
    await queryRunner.query(
      `CREATE TABLE "announcements" ("id" SERIAL NOT NULL, "type" "public"."announcement_type" NOT NULL, "title" character varying(255) NOT NULL, "content" text NOT NULL, "user_id" integer, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_announcements" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_announcements_type" ON "announcements"  ("type") `,
    );
    await queryRunner.query(
      `CREATE TABLE "categories" ("id" SERIAL NOT NULL, "name" character varying(255) NOT NULL, "description" text, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_categories_name" UNIQUE ("name"), CONSTRAINT "PK_categories" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "topic_categories" ("id" SERIAL NOT NULL, "topic_id" integer NOT NULL, "category_id" integer NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_topic_categories_topic_category" UNIQUE ("topic_id", "category_id"), CONSTRAINT "PK_topic_categories" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_topic_categories_category_id" ON "topic_categories"  ("category_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "topics" ("id" SERIAL NOT NULL, "user_id" integer NOT NULL, "title" character varying(255) NOT NULL, "content" text NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_topics" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_topics_created_at" ON "topics"  ("created_at") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_topics_user_id" ON "topics"  ("user_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "comments" ("id" SERIAL NOT NULL, "topic_id" integer NOT NULL, "user_id" integer NOT NULL, "parent_id" integer, "content" text NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_comments" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_comments_parent_id" ON "comments"  ("parent_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_comments_user_id" ON "comments"  ("user_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_comments_topic_id" ON "comments"  ("topic_id") `,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."vote_type" AS ENUM('like', 'dislike')`,
    );
    await queryRunner.query(
      `CREATE TABLE "comment_votes" ("id" SERIAL NOT NULL, "user_id" integer NOT NULL, "comment_id" integer NOT NULL, "type" "public"."vote_type" NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_comment_votes_user_comment" UNIQUE ("user_id", "comment_id"), CONSTRAINT "PK_comment_votes" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_comment_votes_comment_id" ON "comment_votes"  ("comment_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "favorites" ("id" SERIAL NOT NULL, "user_id" integer NOT NULL, "topic_id" integer NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_favorites_user_topic" UNIQUE ("user_id", "topic_id"), CONSTRAINT "PK_favorites" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_favorites_topic_id" ON "favorites"  ("topic_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "topic_votes" ("id" SERIAL NOT NULL, "user_id" integer NOT NULL, "topic_id" integer NOT NULL, "type" "public"."vote_type" NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_topic_votes_user_topic" UNIQUE ("user_id", "topic_id"), CONSTRAINT "PK_topic_votes" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_topic_votes_topic_id" ON "topic_votes"  ("topic_id") `,
    );
    await queryRunner.query(
      `ALTER TABLE "announcements" ADD CONSTRAINT "FK_announcements_user_id" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "topic_categories" ADD CONSTRAINT "FK_topic_categories_topic_id" FOREIGN KEY ("topic_id") REFERENCES "topics"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "topic_categories" ADD CONSTRAINT "FK_topic_categories_category_id" FOREIGN KEY ("category_id") REFERENCES "categories"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "topics" ADD CONSTRAINT "FK_topics_user_id" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "comments" ADD CONSTRAINT "FK_comments_topic_id" FOREIGN KEY ("topic_id") REFERENCES "topics"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "comments" ADD CONSTRAINT "FK_comments_user_id" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "comments" ADD CONSTRAINT "FK_comments_parent_id" FOREIGN KEY ("parent_id") REFERENCES "comments"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "comment_votes" ADD CONSTRAINT "FK_comment_votes_user_id" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "comment_votes" ADD CONSTRAINT "FK_comment_votes_comment_id" FOREIGN KEY ("comment_id") REFERENCES "comments"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "favorites" ADD CONSTRAINT "FK_favorites_user_id" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "favorites" ADD CONSTRAINT "FK_favorites_topic_id" FOREIGN KEY ("topic_id") REFERENCES "topics"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "topic_votes" ADD CONSTRAINT "FK_topic_votes_user_id" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "topic_votes" ADD CONSTRAINT "FK_topic_votes_topic_id" FOREIGN KEY ("topic_id") REFERENCES "topics"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "topic_votes" DROP CONSTRAINT "FK_topic_votes_topic_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "topic_votes" DROP CONSTRAINT "FK_topic_votes_user_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "favorites" DROP CONSTRAINT "FK_favorites_topic_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "favorites" DROP CONSTRAINT "FK_favorites_user_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "comment_votes" DROP CONSTRAINT "FK_comment_votes_comment_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "comment_votes" DROP CONSTRAINT "FK_comment_votes_user_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "comments" DROP CONSTRAINT "FK_comments_parent_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "comments" DROP CONSTRAINT "FK_comments_user_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "comments" DROP CONSTRAINT "FK_comments_topic_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "topics" DROP CONSTRAINT "FK_topics_user_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "topic_categories" DROP CONSTRAINT "FK_topic_categories_category_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "topic_categories" DROP CONSTRAINT "FK_topic_categories_topic_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "announcements" DROP CONSTRAINT "FK_announcements_user_id"`,
    );
    await queryRunner.query(`DROP INDEX "public"."IDX_topic_votes_topic_id"`);
    await queryRunner.query(`DROP TABLE "topic_votes"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_favorites_topic_id"`);
    await queryRunner.query(`DROP TABLE "favorites"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_comment_votes_comment_id"`,
    );
    await queryRunner.query(`DROP TABLE "comment_votes"`);
    await queryRunner.query(`DROP TYPE "public"."vote_type"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_comments_topic_id"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_comments_user_id"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_comments_parent_id"`);
    await queryRunner.query(`DROP TABLE "comments"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_topics_user_id"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_topics_created_at"`);
    await queryRunner.query(`DROP TABLE "topics"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_topic_categories_category_id"`,
    );
    await queryRunner.query(`DROP TABLE "topic_categories"`);
    await queryRunner.query(`DROP TABLE "categories"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_announcements_type"`);
    await queryRunner.query(`DROP TABLE "announcements"`);
    await queryRunner.query(`DROP TYPE "public"."announcement_type"`);
    await queryRunner.query(`DROP TABLE "users"`);
    await queryRunner.query(`DROP TYPE "public"."user_type"`);
  }
}
