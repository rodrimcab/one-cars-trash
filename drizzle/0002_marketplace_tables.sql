CREATE TYPE "public"."condition" AS ENUM('like_new', 'good', 'fair');--> statement-breakpoint
CREATE TYPE "public"."part_request_status" AS ENUM('open', 'closed');--> statement-breakpoint
CREATE TYPE "public"."side" AS ENUM('left', 'right');--> statement-breakpoint
CREATE TABLE "part_request" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"buyer_id" text NOT NULL,
	"part" text NOT NULL,
	"make_id" text NOT NULL,
	"model" text NOT NULL,
	"year" smallint NOT NULL,
	"side" "side",
	"municipality_id" text NOT NULL,
	"note" text,
	"status" "part_request_status" DEFAULT 'open' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "quote" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"part_request_id" uuid NOT NULL,
	"seller_id" text NOT NULL,
	"price_cents" integer NOT NULL,
	"condition" "condition" NOT NULL,
	"note" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "quote_part_request_id_seller_id_unique" UNIQUE("part_request_id","seller_id"),
	CONSTRAINT "quote_price_positive" CHECK ("quote"."price_cents" > 0)
);
--> statement-breakpoint
CREATE TABLE "seller_make" (
	"seller_id" text NOT NULL,
	"make_id" text NOT NULL,
	CONSTRAINT "seller_make_seller_id_make_id_pk" PRIMARY KEY("seller_id","make_id")
);
--> statement-breakpoint
CREATE TABLE "seller_profile" (
	"user_id" text PRIMARY KEY NOT NULL,
	"business_name" text NOT NULL,
	"whatsapp" text NOT NULL,
	"municipality_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "department" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	CONSTRAINT "department_name_unique" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "make" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	CONSTRAINT "make_name_unique" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "model" (
	"make_id" text NOT NULL,
	"name" text NOT NULL,
	CONSTRAINT "model_make_id_name_pk" PRIMARY KEY("make_id","name")
);
--> statement-breakpoint
CREATE TABLE "municipality" (
	"id" text PRIMARY KEY NOT NULL,
	"department_id" text NOT NULL,
	"name" text NOT NULL,
	CONSTRAINT "municipality_department_id_name_unique" UNIQUE("department_id","name")
);
--> statement-breakpoint
ALTER TABLE "part_request" ADD CONSTRAINT "part_request_buyer_id_user_id_fk" FOREIGN KEY ("buyer_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "part_request" ADD CONSTRAINT "part_request_make_id_make_id_fk" FOREIGN KEY ("make_id") REFERENCES "public"."make"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "part_request" ADD CONSTRAINT "part_request_municipality_id_municipality_id_fk" FOREIGN KEY ("municipality_id") REFERENCES "public"."municipality"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quote" ADD CONSTRAINT "quote_part_request_id_part_request_id_fk" FOREIGN KEY ("part_request_id") REFERENCES "public"."part_request"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quote" ADD CONSTRAINT "quote_seller_id_seller_profile_user_id_fk" FOREIGN KEY ("seller_id") REFERENCES "public"."seller_profile"("user_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "seller_make" ADD CONSTRAINT "seller_make_seller_id_seller_profile_user_id_fk" FOREIGN KEY ("seller_id") REFERENCES "public"."seller_profile"("user_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "seller_make" ADD CONSTRAINT "seller_make_make_id_make_id_fk" FOREIGN KEY ("make_id") REFERENCES "public"."make"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "seller_profile" ADD CONSTRAINT "seller_profile_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "seller_profile" ADD CONSTRAINT "seller_profile_municipality_id_municipality_id_fk" FOREIGN KEY ("municipality_id") REFERENCES "public"."municipality"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "model" ADD CONSTRAINT "model_make_id_make_id_fk" FOREIGN KEY ("make_id") REFERENCES "public"."make"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "municipality" ADD CONSTRAINT "municipality_department_id_department_id_fk" FOREIGN KEY ("department_id") REFERENCES "public"."department"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "part_request_make_status_created_idx" ON "part_request" USING btree ("make_id","status","created_at");--> statement-breakpoint
CREATE INDEX "part_request_buyer_created_idx" ON "part_request" USING btree ("buyer_id","created_at");--> statement-breakpoint
CREATE INDEX "quote_seller_created_idx" ON "quote" USING btree ("seller_id","created_at");