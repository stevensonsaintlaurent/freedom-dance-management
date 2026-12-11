-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('MEMBER', 'INSTRUCTOR', 'MANAGER', 'ADMIN');

-- CreateEnum
CREATE TYPE "ClassLevel" AS ENUM ('BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'OPEN_LEVEL');

-- CreateEnum
CREATE TYPE "BookingStatus" AS ENUM ('CONFIRMED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "DayOfWeek" AS ENUM ('MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY');

-- CreateEnum
CREATE TYPE "WeeklyBookingStatus" AS ENUM ('PENDING', 'CONFIRMED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "AttendanceStatus" AS ENUM ('PRESENT', 'ABSENT', 'NO_SHOW');

-- CreateEnum
CREATE TYPE "RentalStatus" AS ENUM ('PENDING', 'APPROVED', 'CONFIRMED', 'COMPLETED', 'CANCELLED', 'REJECTED');

-- CreateEnum
CREATE TYPE "RentalPaymentType" AS ENUM ('DEPOSIT', 'BALANCE', 'FULL_PAYMENT', 'REFUND');

-- CreateEnum
CREATE TYPE "RentalPaymentMethod" AS ENUM ('CASH', 'ZELLE', 'CARD', 'BANK_TRANSFER', 'OTHER');

-- CreateEnum
CREATE TYPE "RentalPricingScope" AS ENUM ('SINGLE_ROOM', 'ENTIRE_STUDIO', 'LARGE_GROUP');

-- CreateEnum
CREATE TYPE "RentalDayType" AS ENUM ('EVERY_DAY', 'WEEKDAY', 'WEEKEND');

-- CreateEnum
CREATE TYPE "NotificationType" AS ENUM ('BOOKING_RECEIVED', 'BOOKING_CONFIRMED', 'BOOKING_CANCELLED', 'CLASS_CANCELLED', 'CLASS_RESTORED', 'CLASS_REMINDER', 'CLASS_RESCHEDULED', 'CHECKOUT_STARTED', 'CHECKOUT_ABANDONED', 'CHECKOUT_EXPIRED', 'ORDER_CONFIRMED', 'ORDER_CANCELLED', 'ORDER_COMPLETED', 'PAYMENT_RECEIVED', 'PAYMENT_FAILED', 'PAYMENT_REMINDER', 'PAYMENT_DUE', 'PAYMENT_OVERDUE', 'PAYMENT_RECEIPT', 'REFUND_REQUESTED', 'REFUND_APPROVED', 'REFUND_COMPLETED', 'REFUND_FAILED', 'REFUND_REJECTED', 'EVENT_BOOKING_CONFIRMED', 'EVENT_REMINDER', 'EVENT_CANCELLED', 'EVENT_RESCHEDULED', 'PRIVATE_LESSON_CONFIRMED', 'PRIVATE_LESSON_REMINDER', 'PRIVATE_LESSON_CANCELLED', 'PRIVATE_LESSON_RESCHEDULED', 'RENTAL_CONFIRMED', 'RENTAL_REMINDER', 'RENTAL_DEPOSIT_RECEIVED', 'RENTAL_BALANCE_DUE', 'RENTAL_CANCELLED', 'MEMBERSHIP_ACTIVATED', 'MEMBERSHIP_RENEWAL_REMINDER', 'MEMBERSHIP_RENEWED', 'MEMBERSHIP_PAYMENT_FAILED', 'MEMBERSHIP_EXPIRING', 'MEMBERSHIP_EXPIRED', 'MEMBERSHIP_CANCELLED');

-- CreateEnum
CREATE TYPE "NotificationChannel" AS ENUM ('EMAIL', 'SMS');

-- CreateEnum
CREATE TYPE "NotificationDeliveryStatus" AS ENUM ('PENDING', 'PROCESSING', 'SENT', 'DELIVERED', 'FAILED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "EventType" AS ENUM ('WEEKEND_INTENSIVE', 'DANCE_WORKSHOP', 'SOCIAL', 'MASTERCLASS', 'LIVE_CONCERT', 'FESTIVAL', 'SPECIAL_EVENT', 'OTHER');

-- CreateEnum
CREATE TYPE "EventStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'CANCELLED', 'COMPLETED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "EventSessionType" AS ENUM ('WORKSHOP', 'MASTERCLASS', 'SOCIAL', 'PERFORMANCE', 'REHEARSAL', 'OTHER');

-- CreateEnum
CREATE TYPE "EventBookingStatus" AS ENUM ('PENDING', 'CONFIRMED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "EventPaymentStatus" AS ENUM ('UNPAID', 'PARTIALLY_PAID', 'PAID', 'REFUNDED');

-- CreateEnum
CREATE TYPE "OrderStatus" AS ENUM ('PENDING', 'PROCESSING', 'COMPLETED', 'CANCELLED', 'EXPIRED', 'REQUIRES_REVIEW');

-- CreateEnum
CREATE TYPE "OrderPaymentStatus" AS ENUM ('UNPAID', 'PROCESSING', 'PARTIALLY_PAID', 'PAID', 'FAILED', 'PARTIALLY_REFUNDED', 'REFUNDED');

-- CreateEnum
CREATE TYPE "OrderPaymentMethod" AS ENUM ('ONLINE', 'PAY_AT_STUDIO');

-- CreateEnum
CREATE TYPE "OrderItemType" AS ENUM ('WEEKLY_CLASS', 'DANCE_CLASS', 'EVENT_TICKET', 'MEMBERSHIP', 'PRIVATE_LESSON', 'PRIVATE_LESSON_PACKAGE', 'STUDIO_RENTAL_DEPOSIT', 'STUDIO_RENTAL_BALANCE', 'STUDIO_RENTAL_FULL', 'OTHER');

-- CreateEnum
CREATE TYPE "OrderItemStatus" AS ENUM ('PENDING', 'RESERVED', 'FULFILLED', 'CANCELLED', 'EXPIRED', 'REQUIRES_REVIEW');

-- CreateEnum
CREATE TYPE "PaymentProvider" AS ENUM ('STRIPE', 'MANUAL');

-- CreateEnum
CREATE TYPE "PaymentMethod" AS ENUM ('CARD', 'CASH', 'ZELLE', 'BANK_TRANSFER', 'OTHER');

-- CreateEnum
CREATE TYPE "PaymentStatus" AS ENUM ('PENDING', 'PROCESSING', 'SUCCEEDED', 'FAILED', 'CANCELLED', 'PARTIALLY_REFUNDED', 'REFUNDED');

-- CreateEnum
CREATE TYPE "RefundStatus" AS ENUM ('REQUESTED', 'APPROVED', 'PROCESSING', 'SUCCEEDED', 'FAILED', 'REJECTED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "RefundReason" AS ENUM ('CUSTOMER_REQUEST', 'CLASS_CANCELLED', 'EVENT_CANCELLED', 'RENTAL_CANCELLED', 'DUPLICATE_PAYMENT', 'INCORRECT_AMOUNT', 'SERVICE_UNAVAILABLE', 'OTHER');

-- CreateEnum
CREATE TYPE "PaymentWebhookStatus" AS ENUM ('PENDING', 'PROCESSING', 'PROCESSED', 'FAILED', 'IGNORED');

-- CreateEnum
CREATE TYPE "MembershipPlanType" AS ENUM ('INDIVIDUAL', 'COUPLE', 'INSTRUCTOR', 'OTHER');

-- CreateEnum
CREATE TYPE "MembershipBillingInterval" AS ENUM ('WEEKLY', 'MONTHLY', 'QUARTERLY', 'YEARLY', 'ONE_TIME');

-- CreateEnum
CREATE TYPE "MembershipSubscriptionStatus" AS ENUM ('PENDING', 'TRIALING', 'ACTIVE', 'PAST_DUE', 'PAUSED', 'CANCELLED', 'EXPIRED', 'REQUIRES_REVIEW');

-- CreateEnum
CREATE TYPE "MembershipParticipantRole" AS ENUM ('OWNER', 'PARTNER', 'MEMBER');

-- CreateEnum
CREATE TYPE "MembershipParticipantStatus" AS ENUM ('PENDING', 'ACTIVE', 'SUSPENDED', 'REMOVED');

-- CreateEnum
CREATE TYPE "MembershipBenefitType" AS ENUM ('GROUP_CLASS', 'PRIVATE_LESSON', 'STUDIO_ACCESS', 'EVENT_ACCESS', 'SOCIAL_ACCESS', 'OTHER');

-- CreateEnum
CREATE TYPE "MembershipBenefitUnit" AS ENUM ('CLASS', 'MINUTE', 'ENTRY', 'CREDIT');

-- CreateEnum
CREATE TYPE "MembershipBenefitScope" AS ENUM ('SHARED', 'INDIVIDUAL');

-- CreateEnum
CREATE TYPE "MembershipEntitlementStatus" AS ENUM ('PENDING', 'ACTIVE', 'EXHAUSTED', 'EXPIRED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "MembershipUsageAction" AS ENUM ('RESERVE', 'CONSUME', 'RELEASE', 'RESTORE', 'ADJUSTMENT');

-- CreateEnum
CREATE TYPE "MembershipUsageSource" AS ENUM ('WEEKLY_CLASS', 'DANCE_CLASS', 'PRIVATE_LESSON', 'STUDIO_RENTAL', 'EVENT', 'SOCIAL', 'ADMINISTRATIVE', 'OTHER');

-- CreateEnum
CREATE TYPE "MembershipBillingType" AS ENUM ('INITIAL_PURCHASE', 'RENEWAL', 'MANUAL_RENEWAL', 'PLAN_CHANGE', 'ADJUSTMENT');

-- CreateEnum
CREATE TYPE "MembershipBillingStatus" AS ENUM ('PENDING', 'PROCESSING', 'PAID', 'FAILED', 'OVERDUE', 'CANCELLED', 'PARTIALLY_REFUNDED', 'REFUNDED', 'REQUIRES_REVIEW');

-- CreateEnum
CREATE TYPE "PrivateLessonPackageType" AS ENUM ('INDIVIDUAL', 'COUPLE', 'SMALL_GROUP', 'CUSTOM');

-- CreateEnum
CREATE TYPE "PrivateLessonPurchaseStatus" AS ENUM ('PENDING', 'ACTIVE', 'EXHAUSTED', 'EXPIRED', 'CANCELLED', 'REFUNDED', 'REQUIRES_REVIEW');

-- CreateEnum
CREATE TYPE "InstructorAvailabilityExceptionType" AS ENUM ('UNAVAILABLE', 'ADDITIONAL_AVAILABILITY');

-- CreateEnum
CREATE TYPE "PrivateLessonReservationStatus" AS ENUM ('PENDING', 'PENDING_APPROVAL', 'APPROVED', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'REJECTED', 'EXPIRED', 'NO_SHOW', 'REQUIRES_REVIEW');

-- CreateEnum
CREATE TYPE "PrivateLessonFundingType" AS ENUM ('DIRECT_PAYMENT', 'PURCHASED_PACKAGE', 'MEMBERSHIP_BENEFIT', 'COMPLIMENTARY');

-- CreateEnum
CREATE TYPE "PrivateLessonParticipantRole" AS ENUM ('PRIMARY', 'PARTNER', 'PARTICIPANT');

-- CreateEnum
CREATE TYPE "PrivateLessonParticipantStatus" AS ENUM ('PENDING', 'CONFIRMED', 'ATTENDED', 'ABSENT', 'NO_SHOW', 'CANCELLED');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "passwordHash" TEXT NOT NULL,
    "role" "UserRole" NOT NULL DEFAULT 'MEMBER',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Session" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "revokedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DanceClass" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "level" "ClassLevel" NOT NULL DEFAULT 'BEGINNER',
    "startsAt" TIMESTAMP(3) NOT NULL,
    "endsAt" TIMESTAMP(3) NOT NULL,
    "capacity" INTEGER NOT NULL DEFAULT 20,
    "priceCents" INTEGER NOT NULL DEFAULT 2000,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "instructorId" TEXT NOT NULL,
    "roomId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DanceClass_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Booking" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "danceClassId" TEXT NOT NULL,
    "status" "BookingStatus" NOT NULL DEFAULT 'CONFIRMED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Booking_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WeeklyClass" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "level" "ClassLevel" NOT NULL DEFAULT 'BEGINNER',
    "dayOfWeek" "DayOfWeek" NOT NULL,
    "startTimeMinutes" INTEGER NOT NULL,
    "durationMinutes" INTEGER NOT NULL,
    "capacity" INTEGER NOT NULL DEFAULT 20,
    "priceCents" INTEGER NOT NULL DEFAULT 2000,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "instructorId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "roomId" TEXT,

    CONSTRAINT "WeeklyClass_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WeeklyClassBooking" (
    "id" TEXT NOT NULL,
    "bookingReference" TEXT NOT NULL,
    "guestFirstName" TEXT NOT NULL,
    "guestLastName" TEXT NOT NULL,
    "guestEmail" TEXT NOT NULL,
    "guestPhone" TEXT NOT NULL,
    "weeklyClassId" TEXT NOT NULL,
    "classDate" DATE NOT NULL,
    "status" "WeeklyBookingStatus" NOT NULL DEFAULT 'PENDING',
    "priceCents" INTEGER NOT NULL,
    "paidAt" TIMESTAMP(3),
    "marketingConsent" BOOLEAN NOT NULL DEFAULT false,
    "smsConsent" BOOLEAN NOT NULL DEFAULT false,
    "smsConsentAt" TIMESTAMP(3),
    "smsConsentVersion" TEXT,
    "notes" TEXT,
    "attendanceStatus" "AttendanceStatus",
    "attendanceMarkedAt" TIMESTAMP(3),
    "attendanceMarkedById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "orderItemId" TEXT,

    CONSTRAINT "WeeklyClassBooking_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StudioCancellation" (
    "id" TEXT NOT NULL,
    "classDate" DATE NOT NULL,
    "reason" TEXT NOT NULL,
    "publicMessage" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "cancelledById" TEXT NOT NULL,
    "cancelledAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "restoredById" TEXT,
    "restoredAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StudioCancellation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ClassCancellation" (
    "id" TEXT NOT NULL,
    "weeklyClassId" TEXT NOT NULL,
    "classDate" DATE NOT NULL,
    "reason" TEXT NOT NULL,
    "publicMessage" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "cancelledById" TEXT NOT NULL,
    "cancelledAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "restoredById" TEXT,
    "restoredAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ClassCancellation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StudioRoom" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "capacity" INTEGER,
    "areaSquareFeet" INTEGER,
    "amenities" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "photoUrls" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StudioRoom_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RentalCategory" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RentalCategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RentalRate" (
    "id" TEXT NOT NULL,
    "roomId" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "hourlyRateCents" INTEGER NOT NULL,
    "minimumMinutes" INTEGER NOT NULL DEFAULT 60,
    "billingIncrementMinutes" INTEGER NOT NULL DEFAULT 60,
    "depositBasisPoints" INTEGER NOT NULL DEFAULT 5000,
    "depositRefundable" BOOLEAN NOT NULL DEFAULT false,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RentalRate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StudioRental" (
    "id" TEXT NOT NULL,
    "reference" TEXT NOT NULL,
    "customerId" TEXT,
    "contactName" TEXT NOT NULL,
    "contactEmail" TEXT NOT NULL,
    "contactPhone" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "startsAt" TIMESTAMPTZ(3) NOT NULL,
    "endsAt" TIMESTAMPTZ(3) NOT NULL,
    "status" "RentalStatus" NOT NULL DEFAULT 'PENDING',
    "guestCount" INTEGER,
    "notes" TEXT,
    "totalCents" INTEGER NOT NULL,
    "cleaningFeeCents" INTEGER NOT NULL DEFAULT 0,
    "depositRequiredCents" INTEGER NOT NULL,
    "depositRefundable" BOOLEAN NOT NULL DEFAULT false,
    "agreementVersion" TEXT,
    "agreementAcceptedAt" TIMESTAMP(3),
    "approvedById" TEXT,
    "approvedAt" TIMESTAMP(3),
    "cancelledAt" TIMESTAMP(3),
    "cancellationReason" TEXT,
    "seriesId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StudioRental_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RentalRoom" (
    "rentalId" TEXT NOT NULL,
    "roomId" TEXT NOT NULL,
    "hourlyRateCents" INTEGER NOT NULL,
    "billedMinutes" INTEGER NOT NULL,
    "subtotalCents" INTEGER NOT NULL,

    CONSTRAINT "RentalRoom_pkey" PRIMARY KEY ("rentalId","roomId")
);

-- CreateTable
CREATE TABLE "RentalPayment" (
    "id" TEXT NOT NULL,
    "rentalId" TEXT NOT NULL,
    "type" "RentalPaymentType" NOT NULL,
    "method" "RentalPaymentMethod" NOT NULL,
    "amountCents" INTEGER NOT NULL,
    "reference" TEXT,
    "paidAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "recordedById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "paymentId" TEXT,

    CONSTRAINT "RentalPayment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RentalSeries" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "notes" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RentalSeries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RoomBlock" (
    "id" TEXT NOT NULL,
    "roomId" TEXT NOT NULL,
    "startsAt" TIMESTAMPTZ(3) NOT NULL,
    "endsAt" TIMESTAMPTZ(3) NOT NULL,
    "reason" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RoomBlock_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RoomOperatingHours" (
    "id" TEXT NOT NULL,
    "roomId" TEXT NOT NULL,
    "dayOfWeek" "DayOfWeek" NOT NULL,
    "opensAtMinutes" INTEGER NOT NULL,
    "closesAtMinutes" INTEGER NOT NULL,

    CONSTRAINT "RoomOperatingHours_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RentalPricingRule" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "scope" "RentalPricingScope" NOT NULL,
    "dayType" "RentalDayType" NOT NULL DEFAULT 'EVERY_DAY',
    "startTimeMinutes" INTEGER NOT NULL DEFAULT 0,
    "endTimeMinutes" INTEGER NOT NULL DEFAULT 1440,
    "hourlyRateCents" INTEGER,
    "requiresQuote" BOOLEAN NOT NULL DEFAULT false,
    "cleaningFeeCents" INTEGER NOT NULL DEFAULT 0,
    "minimumMinutes" INTEGER NOT NULL DEFAULT 60,
    "billingIncrementMinutes" INTEGER NOT NULL DEFAULT 60,
    "depositBasisPoints" INTEGER NOT NULL DEFAULT 5000,
    "depositRefundable" BOOLEAN NOT NULL DEFAULT false,
    "minimumGuestCount" INTEGER,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RentalPricingRule_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Notification" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "weeklyBookingId" TEXT,
    "type" "NotificationType" NOT NULL,
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "data" JSONB,
    "dedupeKey" TEXT NOT NULL,
    "readAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "orderId" TEXT,

    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NotificationDelivery" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "weeklyBookingId" TEXT,
    "type" "NotificationType" NOT NULL,
    "channel" "NotificationChannel" NOT NULL,
    "recipient" TEXT NOT NULL,
    "subject" TEXT,
    "payload" JSONB NOT NULL,
    "dedupeKey" TEXT NOT NULL,
    "status" "NotificationDeliveryStatus" NOT NULL DEFAULT 'PENDING',
    "scheduledAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "nextAttemptAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMPTZ(3),
    "attemptCount" INTEGER NOT NULL DEFAULT 0,
    "maxAttempts" INTEGER NOT NULL DEFAULT 5,
    "lockedUntil" TIMESTAMPTZ(3),
    "lockToken" TEXT,
    "provider" TEXT,
    "providerMessageId" TEXT,
    "lastError" TEXT,
    "sentAt" TIMESTAMPTZ(3),
    "deliveredAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,
    "orderId" TEXT,

    CONSTRAINT "NotificationDelivery_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NotificationPreference" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "dashboardEnabled" BOOLEAN NOT NULL DEFAULT true,
    "emailEnabled" BOOLEAN NOT NULL DEFAULT true,
    "smsEnabled" BOOLEAN NOT NULL DEFAULT false,
    "smsConsentAt" TIMESTAMP(3),
    "smsConsentVersion" TEXT,
    "remindersEnabled" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "NotificationPreference_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Event" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "subtitle" TEXT,
    "description" TEXT,
    "category" TEXT,
    "type" "EventType" NOT NULL,
    "status" "EventStatus" NOT NULL DEFAULT 'DRAFT',
    "instructorName" TEXT,
    "level" TEXT,
    "startDate" DATE NOT NULL,
    "endDate" DATE NOT NULL,
    "startsAt" TIMESTAMPTZ(3),
    "endsAt" TIMESTAMPTZ(3),
    "timezone" TEXT NOT NULL DEFAULT 'America/Los_Angeles',
    "timeLabel" TEXT,
    "durationLabel" TEXT,
    "location" TEXT,
    "address" TEXT,
    "imageUrl" TEXT,
    "imageFit" TEXT NOT NULL DEFAULT 'contain',
    "highlight" TEXT,
    "announcement" TEXT,
    "buttonLabel" TEXT NOT NULL DEFAULT 'Register Now',
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "showInHero" BOOLEAN NOT NULL DEFAULT false,
    "rehearsalInfo" JSONB,
    "capacity" INTEGER,
    "registrationEnabled" BOOLEAN NOT NULL DEFAULT false,
    "registrationOpensAt" TIMESTAMPTZ(3),
    "registrationClosesAt" TIMESTAMPTZ(3),
    "publishedAt" TIMESTAMPTZ(3),
    "cancelledAt" TIMESTAMPTZ(3),
    "cancellationReason" TEXT,
    "idempotencyKey" TEXT,
    "requestHash" TEXT,
    "createdById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Event_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EventSession" (
    "id" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "type" "EventSessionType" NOT NULL DEFAULT 'WORKSHOP',
    "instructorName" TEXT,
    "level" TEXT,
    "sessionDate" DATE NOT NULL,
    "startsAt" TIMESTAMPTZ(3),
    "endsAt" TIMESTAMPTZ(3),
    "timeLabel" TEXT,
    "durationLabel" TEXT,
    "roomId" TEXT,
    "location" TEXT,
    "capacity" INTEGER,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EventSession_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EventTicketType" (
    "id" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "priceCents" INTEGER NOT NULL,
    "quantityAvailable" INTEGER,
    "maxPerBooking" INTEGER NOT NULL DEFAULT 10,
    "salesStartAt" TIMESTAMPTZ(3),
    "salesEndAt" TIMESTAMPTZ(3),
    "includesAllSessions" BOOLEAN NOT NULL DEFAULT false,
    "benefits" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EventTicketType_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EventTicketSession" (
    "eventId" TEXT NOT NULL,
    "ticketTypeId" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,

    CONSTRAINT "EventTicketSession_pkey" PRIMARY KEY ("ticketTypeId","sessionId")
);

-- CreateTable
CREATE TABLE "EventBooking" (
    "id" TEXT NOT NULL,
    "bookingReference" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "userId" TEXT,
    "guestFirstName" TEXT NOT NULL,
    "guestLastName" TEXT NOT NULL,
    "guestEmail" TEXT NOT NULL,
    "guestPhone" TEXT NOT NULL,
    "status" "EventBookingStatus" NOT NULL DEFAULT 'PENDING',
    "totalCents" INTEGER NOT NULL,
    "paymentStatus" "EventPaymentStatus" NOT NULL DEFAULT 'UNPAID',
    "paidCents" INTEGER NOT NULL DEFAULT 0,
    "paidAt" TIMESTAMPTZ(3),
    "marketingConsent" BOOLEAN NOT NULL DEFAULT false,
    "notes" TEXT,
    "confirmedAt" TIMESTAMPTZ(3),
    "cancelledAt" TIMESTAMPTZ(3),
    "cancellationReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "orderId" TEXT,

    CONSTRAINT "EventBooking_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EventBookingItem" (
    "id" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "bookingId" TEXT NOT NULL,
    "ticketTypeId" TEXT NOT NULL,
    "ticketName" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL,
    "unitPriceCents" INTEGER NOT NULL,
    "subtotalCents" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "orderItemId" TEXT,

    CONSTRAINT "EventBookingItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Order" (
    "id" TEXT NOT NULL,
    "reference" TEXT NOT NULL,
    "guestFirstName" TEXT NOT NULL,
    "userId" TEXT,
    "guestLastName" TEXT NOT NULL,
    "guestEmail" TEXT NOT NULL,
    "guestPhone" TEXT NOT NULL,
    "status" "OrderStatus" NOT NULL DEFAULT 'PENDING',
    "paymentStatus" "OrderPaymentStatus" NOT NULL DEFAULT 'UNPAID',
    "paymentMethod" "OrderPaymentMethod" NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "subtotalCents" INTEGER NOT NULL,
    "discountCents" INTEGER NOT NULL DEFAULT 0,
    "taxCents" INTEGER NOT NULL DEFAULT 0,
    "totalCents" INTEGER NOT NULL,
    "paidCents" INTEGER NOT NULL DEFAULT 0,
    "refundedCents" INTEGER NOT NULL DEFAULT 0,
    "marketingConsent" BOOLEAN NOT NULL DEFAULT false,
    "marketingConsentAt" TIMESTAMPTZ(3),
    "marketingConsentVersion" TEXT,
    "smsConsent" BOOLEAN NOT NULL DEFAULT false,
    "smsConsentAt" TIMESTAMPTZ(3),
    "smsConsentVersion" TEXT,
    "checkoutReminderConsent" BOOLEAN NOT NULL DEFAULT false,
    "checkoutReminderConsentAt" TIMESTAMPTZ(3),
    "remindersOptedOutAt" TIMESTAMPTZ(3),
    "paymentDueAt" TIMESTAMPTZ(3),
    "lastActivityAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "recoveryTokenHash" TEXT,
    "recoveryTokenExpiresAt" TIMESTAMPTZ(3),
    "idempotencyKey" TEXT NOT NULL,
    "requestHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMPTZ(3),
    "paidAt" TIMESTAMPTZ(3),
    "completedAt" TIMESTAMPTZ(3),
    "cancelledAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "Order_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OrderItem" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "type" "OrderItemType" NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "productId" TEXT,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "unitPriceCents" INTEGER NOT NULL,
    "subtotalCents" INTEGER NOT NULL,
    "discountCents" INTEGER NOT NULL DEFAULT 0,
    "taxCents" INTEGER NOT NULL DEFAULT 0,
    "totalCents" INTEGER NOT NULL,
    "status" "OrderItemStatus" NOT NULL DEFAULT 'PENDING',
    "serviceDate" DATE,
    "startsAt" TIMESTAMPTZ(3),
    "endsAt" TIMESTAMPTZ(3),
    "metadata" JSONB,
    "fulfilledAt" TIMESTAMPTZ(3),
    "cancelledAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,
    "studioRentalId" TEXT,

    CONSTRAINT "OrderItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Payment" (
    "id" TEXT NOT NULL,
    "reference" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "provider" "PaymentProvider" NOT NULL,
    "method" "PaymentMethod",
    "status" "PaymentStatus" NOT NULL DEFAULT 'PENDING',
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "amountCents" INTEGER NOT NULL,
    "refundedCents" INTEGER NOT NULL DEFAULT 0,
    "stripeCheckoutSessionId" TEXT,
    "stripePaymentIntentId" TEXT,
    "stripeChargeId" TEXT,
    "stripeCustomerId" TEXT,
    "idempotencyKey" TEXT NOT NULL,
    "isLiveMode" BOOLEAN NOT NULL DEFAULT false,
    "externalReference" TEXT,
    "recordedById" TEXT,
    "failureCode" TEXT,
    "failureMessage" TEXT,
    "metadata" JSONB,
    "paidAt" TIMESTAMPTZ(3),
    "failedAt" TIMESTAMPTZ(3),
    "cancelledAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "Payment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Refund" (
    "id" TEXT NOT NULL,
    "reference" TEXT NOT NULL,
    "paymentId" TEXT NOT NULL,
    "status" "RefundStatus" NOT NULL DEFAULT 'REQUESTED',
    "reason" "RefundReason" NOT NULL,
    "notes" TEXT,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "amountCents" INTEGER NOT NULL,
    "stripeRefundId" TEXT,
    "externalReference" TEXT,
    "idempotencyKey" TEXT NOT NULL,
    "requestedById" TEXT,
    "approvedById" TEXT,
    "processedById" TEXT,
    "failureCode" TEXT,
    "failureMessage" TEXT,
    "requestedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "approvedAt" TIMESTAMPTZ(3),
    "processedAt" TIMESTAMPTZ(3),
    "failedAt" TIMESTAMPTZ(3),
    "rejectedAt" TIMESTAMPTZ(3),
    "cancelledAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "Refund_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PaymentWebhookEvent" (
    "id" TEXT NOT NULL,
    "provider" "PaymentProvider" NOT NULL DEFAULT 'STRIPE',
    "providerEventId" TEXT NOT NULL,
    "eventType" TEXT NOT NULL,
    "apiVersion" TEXT,
    "isLiveMode" BOOLEAN NOT NULL DEFAULT false,
    "status" "PaymentWebhookStatus" NOT NULL DEFAULT 'PENDING',
    "providerObjectId" TEXT,
    "payload" JSONB NOT NULL,
    "attemptCount" INTEGER NOT NULL DEFAULT 0,
    "nextAttemptAt" TIMESTAMPTZ(3),
    "lockedUntil" TIMESTAMPTZ(3),
    "lockToken" TEXT,
    "lastError" TEXT,
    "providerCreatedAt" TIMESTAMPTZ(3),
    "receivedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "processedAt" TIMESTAMPTZ(3),
    "failedAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "PaymentWebhookEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MembershipPlan" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "type" "MembershipPlanType" NOT NULL DEFAULT 'INDIVIDUAL',
    "priceCents" INTEGER NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "billingInterval" "MembershipBillingInterval" NOT NULL DEFAULT 'MONTHLY',
    "commitmentMonths" INTEGER,
    "validityDays" INTEGER,
    "unlimitedClasses" BOOLEAN NOT NULL DEFAULT false,
    "classesPerPeriod" INTEGER,
    "classesPerWeek" INTEGER,
    "privateLessonMinutesPerPeriod" INTEGER NOT NULL DEFAULT 0,
    "studioMinutesPerWeek" INTEGER NOT NULL DEFAULT 0,
    "maxMembers" INTEGER NOT NULL DEFAULT 1,
    "benefits" TEXT[],
    "autoRenewAvailable" BOOLEAN NOT NULL DEFAULT true,
    "stripeTestProductId" TEXT,
    "stripeTestPriceId" TEXT,
    "stripeLiveProductId" TEXT,
    "stripeLivePriceId" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "isPublic" BOOLEAN NOT NULL DEFAULT true,
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "metadata" JSONB,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "MembershipPlan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MembershipSubscription" (
    "id" TEXT NOT NULL,
    "reference" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "planId" TEXT NOT NULL,
    "status" "MembershipSubscriptionStatus" NOT NULL DEFAULT 'PENDING',
    "paymentProvider" "PaymentProvider" NOT NULL,
    "autoRenew" BOOLEAN NOT NULL DEFAULT false,
    "isLiveMode" BOOLEAN NOT NULL DEFAULT false,
    "planName" TEXT NOT NULL,
    "priceCents" INTEGER NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "billingInterval" "MembershipBillingInterval" NOT NULL,
    "benefitsSnapshot" JSONB NOT NULL,
    "startsAt" TIMESTAMPTZ(3),
    "expiresAt" TIMESTAMPTZ(3),
    "currentPeriodStart" TIMESTAMPTZ(3),
    "currentPeriodEnd" TIMESTAMPTZ(3),
    "nextBillingAt" TIMESTAMPTZ(3),
    "lastPaymentAt" TIMESTAMPTZ(3),
    "gracePeriodEndAt" TIMESTAMPTZ(3),
    "commitmentEndsAt" TIMESTAMPTZ(3),
    "stripeCustomerId" TEXT,
    "stripeSubscriptionId" TEXT,
    "stripePriceId" TEXT,
    "cancelAtPeriodEnd" BOOLEAN NOT NULL DEFAULT false,
    "cancellationReason" TEXT,
    "cancelledAt" TIMESTAMPTZ(3),
    "pausedAt" TIMESTAMPTZ(3),
    "resumeAt" TIMESTAMPTZ(3),
    "idempotencyKey" TEXT NOT NULL,
    "metadata" JSONB,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "MembershipSubscription_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MembershipParticipant" (
    "id" TEXT NOT NULL,
    "subscriptionId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "role" "MembershipParticipantRole" NOT NULL DEFAULT 'MEMBER',
    "status" "MembershipParticipantStatus" NOT NULL DEFAULT 'PENDING',
    "accessStartsAt" TIMESTAMPTZ(3),
    "accessEndsAt" TIMESTAMPTZ(3),
    "invitedAt" TIMESTAMPTZ(3),
    "acceptedAt" TIMESTAMPTZ(3),
    "activatedAt" TIMESTAMPTZ(3),
    "suspendedAt" TIMESTAMPTZ(3),
    "removedAt" TIMESTAMPTZ(3),
    "notes" TEXT,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "MembershipParticipant_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MembershipEntitlement" (
    "id" TEXT NOT NULL,
    "subscriptionId" TEXT NOT NULL,
    "participantId" TEXT,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "type" "MembershipBenefitType" NOT NULL,
    "unit" "MembershipBenefitUnit" NOT NULL,
    "scope" "MembershipBenefitScope" NOT NULL DEFAULT 'INDIVIDUAL',
    "status" "MembershipEntitlementStatus" NOT NULL DEFAULT 'PENDING',
    "isUnlimited" BOOLEAN NOT NULL DEFAULT false,
    "allocatedUnits" INTEGER,
    "reservedUnits" INTEGER NOT NULL DEFAULT 0,
    "consumedUnits" INTEGER NOT NULL DEFAULT 0,
    "periodStart" TIMESTAMPTZ(3) NOT NULL,
    "periodEnd" TIMESTAMPTZ(3) NOT NULL,
    "allocationKey" TEXT NOT NULL,
    "restrictions" JSONB,
    "metadata" JSONB,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "MembershipEntitlement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MembershipUsage" (
    "id" TEXT NOT NULL,
    "entitlementId" TEXT NOT NULL,
    "participantId" TEXT NOT NULL,
    "action" "MembershipUsageAction" NOT NULL,
    "source" "MembershipUsageSource" NOT NULL,
    "sourceId" TEXT,
    "units" INTEGER NOT NULL,
    "allocatedUnitsDelta" INTEGER NOT NULL DEFAULT 0,
    "reservedUnitsDelta" INTEGER NOT NULL DEFAULT 0,
    "consumedUnitsDelta" INTEGER NOT NULL DEFAULT 0,
    "weeklyClassBookingId" TEXT,
    "orderItemId" TEXT,
    "idempotencyKey" TEXT NOT NULL,
    "recordedById" TEXT,
    "reason" TEXT,
    "notes" TEXT,
    "metadata" JSONB,
    "serviceAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MembershipUsage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MembershipBilling" (
    "id" TEXT NOT NULL,
    "reference" TEXT NOT NULL,
    "subscriptionId" TEXT NOT NULL,
    "orderItemId" TEXT,
    "type" "MembershipBillingType" NOT NULL,
    "status" "MembershipBillingStatus" NOT NULL DEFAULT 'PENDING',
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "subtotalCents" INTEGER NOT NULL,
    "discountCents" INTEGER NOT NULL DEFAULT 0,
    "taxCents" INTEGER NOT NULL DEFAULT 0,
    "totalCents" INTEGER NOT NULL,
    "paidCents" INTEGER NOT NULL DEFAULT 0,
    "refundedCents" INTEGER NOT NULL DEFAULT 0,
    "periodStart" TIMESTAMPTZ(3) NOT NULL,
    "periodEnd" TIMESTAMPTZ(3) NOT NULL,
    "provider" "PaymentProvider" NOT NULL,
    "isLiveMode" BOOLEAN NOT NULL DEFAULT false,
    "stripeInvoiceId" TEXT,
    "idempotencyKey" TEXT NOT NULL,
    "dueAt" TIMESTAMPTZ(3),
    "paidAt" TIMESTAMPTZ(3),
    "failedAt" TIMESTAMPTZ(3),
    "cancelledAt" TIMESTAMPTZ(3),
    "failureCode" TEXT,
    "failureMessage" TEXT,
    "notes" TEXT,
    "metadata" JSONB,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "MembershipBilling_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PrivateLessonPackage" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "type" "PrivateLessonPackageType" NOT NULL DEFAULT 'INDIVIDUAL',
    "priceCents" INTEGER NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "sessionDurationMinutes" INTEGER NOT NULL DEFAULT 60,
    "includedSessions" INTEGER NOT NULL DEFAULT 1,
    "totalMinutes" INTEGER NOT NULL,
    "minParticipants" INTEGER NOT NULL DEFAULT 1,
    "maxParticipants" INTEGER NOT NULL DEFAULT 1,
    "validityDays" INTEGER,
    "sessionsPerWeek" INTEGER,
    "instructorSelectionAllowed" BOOLEAN NOT NULL DEFAULT true,
    "requiresAssistant" BOOLEAN NOT NULL DEFAULT false,
    "benefits" TEXT[],
    "requiresApproval" BOOLEAN NOT NULL DEFAULT true,
    "minimumNoticeHours" INTEGER NOT NULL DEFAULT 24,
    "cancellationNoticeHours" INTEGER NOT NULL DEFAULT 24,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "isPublic" BOOLEAN NOT NULL DEFAULT true,
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "metadata" JSONB,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "PrivateLessonPackage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PrivateLessonPurchase" (
    "id" TEXT NOT NULL,
    "reference" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "packageId" TEXT NOT NULL,
    "orderItemId" TEXT NOT NULL,
    "status" "PrivateLessonPurchaseStatus" NOT NULL DEFAULT 'PENDING',
    "packageName" TEXT NOT NULL,
    "packageType" "PrivateLessonPackageType" NOT NULL,
    "priceCents" INTEGER NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "sessionDurationMinutes" INTEGER NOT NULL,
    "includedSessions" INTEGER NOT NULL,
    "totalMinutes" INTEGER NOT NULL,
    "reservedMinutes" INTEGER NOT NULL DEFAULT 0,
    "consumedMinutes" INTEGER NOT NULL DEFAULT 0,
    "minParticipants" INTEGER NOT NULL DEFAULT 1,
    "maxParticipants" INTEGER NOT NULL DEFAULT 1,
    "packageSnapshot" JSONB NOT NULL,
    "preferredInstructorId" TEXT,
    "purchasedAt" TIMESTAMPTZ(3),
    "activatedAt" TIMESTAMPTZ(3),
    "expiresAt" TIMESTAMPTZ(3),
    "exhaustedAt" TIMESTAMPTZ(3),
    "cancelledAt" TIMESTAMPTZ(3),
    "refundedAt" TIMESTAMPTZ(3),
    "idempotencyKey" TEXT NOT NULL,
    "notes" TEXT,
    "metadata" JSONB,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "PrivateLessonPurchase_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InstructorAvailability" (
    "id" TEXT NOT NULL,
    "instructorId" TEXT NOT NULL,
    "roomId" TEXT,
    "dayOfWeek" INTEGER NOT NULL,
    "startTimeMinutes" INTEGER NOT NULL,
    "endTimeMinutes" INTEGER NOT NULL,
    "timezone" TEXT NOT NULL DEFAULT 'America/Los_Angeles',
    "allowsPrivateLessons" BOOLEAN NOT NULL DEFAULT true,
    "allowsGroupClasses" BOOLEAN NOT NULL DEFAULT false,
    "minimumNoticeHours" INTEGER NOT NULL DEFAULT 24,
    "bufferMinutes" INTEGER NOT NULL DEFAULT 15,
    "effectiveFrom" DATE,
    "effectiveUntil" DATE,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "notes" TEXT,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "InstructorAvailability_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InstructorAvailabilityException" (
    "id" TEXT NOT NULL,
    "instructorId" TEXT NOT NULL,
    "roomId" TEXT,
    "type" "InstructorAvailabilityExceptionType" NOT NULL,
    "title" TEXT,
    "reason" TEXT,
    "startsAt" TIMESTAMPTZ(3) NOT NULL,
    "endsAt" TIMESTAMPTZ(3) NOT NULL,
    "timezone" TEXT NOT NULL DEFAULT 'America/Los_Angeles',
    "isAllDay" BOOLEAN NOT NULL DEFAULT false,
    "allowsPrivateLessons" BOOLEAN NOT NULL DEFAULT true,
    "allowsGroupClasses" BOOLEAN NOT NULL DEFAULT false,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdById" TEXT,
    "cancelledById" TEXT,
    "cancelledAt" TIMESTAMPTZ(3),
    "notes" TEXT,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "InstructorAvailabilityException_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PrivateLessonReservation" (
    "id" TEXT NOT NULL,
    "reference" TEXT NOT NULL,
    "customerId" TEXT NOT NULL,
    "instructorId" TEXT NOT NULL,
    "assistantId" TEXT,
    "roomId" TEXT NOT NULL,
    "purchaseId" TEXT,
    "membershipEntitlementId" TEXT,
    "orderItemId" TEXT,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "danceStyle" TEXT,
    "level" TEXT,
    "status" "PrivateLessonReservationStatus" NOT NULL DEFAULT 'PENDING',
    "fundingType" "PrivateLessonFundingType" NOT NULL,
    "startsAt" TIMESTAMPTZ(3) NOT NULL,
    "endsAt" TIMESTAMPTZ(3) NOT NULL,
    "timezone" TEXT NOT NULL DEFAULT 'America/Los_Angeles',
    "durationMinutes" INTEGER NOT NULL,
    "bufferMinutes" INTEGER NOT NULL DEFAULT 15,
    "participantCount" INTEGER NOT NULL DEFAULT 1,
    "priceCents" INTEGER NOT NULL DEFAULT 0,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "holdExpiresAt" TIMESTAMPTZ(3),
    "requiresApproval" BOOLEAN NOT NULL DEFAULT true,
    "approvedById" TEXT,
    "approvedAt" TIMESTAMPTZ(3),
    "confirmedAt" TIMESTAMPTZ(3),
    "startedAt" TIMESTAMPTZ(3),
    "completedAt" TIMESTAMPTZ(3),
    "rejectedAt" TIMESTAMPTZ(3),
    "noShowAt" TIMESTAMPTZ(3),
    "cancelledById" TEXT,
    "cancelledAt" TIMESTAMPTZ(3),
    "cancellationReason" TEXT,
    "idempotencyKey" TEXT NOT NULL,
    "customerNotes" TEXT,
    "instructorNotes" TEXT,
    "internalNotes" TEXT,
    "metadata" JSONB,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "PrivateLessonReservation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PrivateLessonParticipant" (
    "id" TEXT NOT NULL,
    "reservationId" TEXT NOT NULL,
    "userId" TEXT,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "email" TEXT,
    "phone" TEXT,
    "role" "PrivateLessonParticipantRole" NOT NULL DEFAULT 'PARTICIPANT',
    "status" "PrivateLessonParticipantStatus" NOT NULL DEFAULT 'PENDING',
    "experienceLevel" TEXT,
    "danceRole" TEXT,
    "attendanceMarkedAt" TIMESTAMPTZ(3),
    "attendanceMarkedById" TEXT,
    "confirmedAt" TIMESTAMPTZ(3),
    "attendedAt" TIMESTAMPTZ(3),
    "cancelledAt" TIMESTAMPTZ(3),
    "notes" TEXT,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "PrivateLessonParticipant_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "User_role_idx" ON "User"("role");

-- CreateIndex
CREATE UNIQUE INDEX "Session_tokenHash_key" ON "Session"("tokenHash");

-- CreateIndex
CREATE INDEX "Session_userId_idx" ON "Session"("userId");

-- CreateIndex
CREATE INDEX "Session_expiresAt_idx" ON "Session"("expiresAt");

-- CreateIndex
CREATE INDEX "DanceClass_instructorId_idx" ON "DanceClass"("instructorId");

-- CreateIndex
CREATE INDEX "DanceClass_startsAt_idx" ON "DanceClass"("startsAt");

-- CreateIndex
CREATE INDEX "DanceClass_roomId_startsAt_idx" ON "DanceClass"("roomId", "startsAt");

-- CreateIndex
CREATE INDEX "Booking_danceClassId_status_idx" ON "Booking"("danceClassId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "Booking_userId_danceClassId_key" ON "Booking"("userId", "danceClassId");

-- CreateIndex
CREATE INDEX "WeeklyClass_dayOfWeek_startTimeMinutes_idx" ON "WeeklyClass"("dayOfWeek", "startTimeMinutes");

-- CreateIndex
CREATE INDEX "WeeklyClass_roomId_dayOfWeek_startTimeMinutes_idx" ON "WeeklyClass"("roomId", "dayOfWeek", "startTimeMinutes");

-- CreateIndex
CREATE INDEX "WeeklyClass_instructorId_idx" ON "WeeklyClass"("instructorId");

-- CreateIndex
CREATE UNIQUE INDEX "WeeklyClassBooking_orderItemId_key" ON "WeeklyClassBooking"("orderItemId");

-- CreateIndex
CREATE INDEX "WeeklyClassBooking_weeklyClassId_classDate_status_idx" ON "WeeklyClassBooking"("weeklyClassId", "classDate", "status");

-- CreateIndex
CREATE INDEX "WeeklyClassBooking_guestEmail_idx" ON "WeeklyClassBooking"("guestEmail");

-- CreateIndex
CREATE INDEX "WeeklyClassBooking_bookingReference_idx" ON "WeeklyClassBooking"("bookingReference");

-- CreateIndex
CREATE INDEX "WeeklyClassBooking_attendanceStatus_idx" ON "WeeklyClassBooking"("attendanceStatus");

-- CreateIndex
CREATE UNIQUE INDEX "StudioCancellation_classDate_key" ON "StudioCancellation"("classDate");

-- CreateIndex
CREATE INDEX "StudioCancellation_isActive_classDate_idx" ON "StudioCancellation"("isActive", "classDate");

-- CreateIndex
CREATE INDEX "StudioCancellation_cancelledById_idx" ON "StudioCancellation"("cancelledById");

-- CreateIndex
CREATE INDEX "ClassCancellation_classDate_isActive_idx" ON "ClassCancellation"("classDate", "isActive");

-- CreateIndex
CREATE INDEX "ClassCancellation_cancelledById_idx" ON "ClassCancellation"("cancelledById");

-- CreateIndex
CREATE UNIQUE INDEX "ClassCancellation_weeklyClassId_classDate_key" ON "ClassCancellation"("weeklyClassId", "classDate");

-- CreateIndex
CREATE UNIQUE INDEX "StudioRoom_name_key" ON "StudioRoom"("name");

-- CreateIndex
CREATE UNIQUE INDEX "RentalCategory_name_key" ON "RentalCategory"("name");

-- CreateIndex
CREATE UNIQUE INDEX "RentalRate_roomId_categoryId_key" ON "RentalRate"("roomId", "categoryId");

-- CreateIndex
CREATE UNIQUE INDEX "StudioRental_reference_key" ON "StudioRental"("reference");

-- CreateIndex
CREATE INDEX "StudioRental_status_startsAt_endsAt_idx" ON "StudioRental"("status", "startsAt", "endsAt");

-- CreateIndex
CREATE INDEX "StudioRental_customerId_idx" ON "StudioRental"("customerId");

-- CreateIndex
CREATE INDEX "StudioRental_seriesId_idx" ON "StudioRental"("seriesId");

-- CreateIndex
CREATE INDEX "RentalRoom_roomId_idx" ON "RentalRoom"("roomId");

-- CreateIndex
CREATE UNIQUE INDEX "RentalPayment_paymentId_key" ON "RentalPayment"("paymentId");

-- CreateIndex
CREATE INDEX "RentalPayment_rentalId_paidAt_idx" ON "RentalPayment"("rentalId", "paidAt");

-- CreateIndex
CREATE INDEX "RoomBlock_roomId_isActive_startsAt_endsAt_idx" ON "RoomBlock"("roomId", "isActive", "startsAt", "endsAt");

-- CreateIndex
CREATE UNIQUE INDEX "RoomOperatingHours_roomId_dayOfWeek_opensAtMinutes_key" ON "RoomOperatingHours"("roomId", "dayOfWeek", "opensAtMinutes");

-- CreateIndex
CREATE INDEX "RentalPricingRule_scope_dayType_isActive_idx" ON "RentalPricingRule"("scope", "dayType", "isActive");

-- CreateIndex
CREATE UNIQUE INDEX "RentalPricingRule_scope_dayType_startTimeMinutes_endTimeMin_key" ON "RentalPricingRule"("scope", "dayType", "startTimeMinutes", "endTimeMinutes");

-- CreateIndex
CREATE UNIQUE INDEX "Notification_dedupeKey_key" ON "Notification"("dedupeKey");

-- CreateIndex
CREATE INDEX "Notification_userId_readAt_createdAt_idx" ON "Notification"("userId", "readAt", "createdAt");

-- CreateIndex
CREATE INDEX "Notification_weeklyBookingId_idx" ON "Notification"("weeklyBookingId");

-- CreateIndex
CREATE INDEX "Notification_orderId_idx" ON "Notification"("orderId");

-- CreateIndex
CREATE UNIQUE INDEX "NotificationDelivery_dedupeKey_key" ON "NotificationDelivery"("dedupeKey");

-- CreateIndex
CREATE INDEX "NotificationDelivery_status_nextAttemptAt_idx" ON "NotificationDelivery"("status", "nextAttemptAt");

-- CreateIndex
CREATE INDEX "NotificationDelivery_status_lockedUntil_idx" ON "NotificationDelivery"("status", "lockedUntil");

-- CreateIndex
CREATE INDEX "NotificationDelivery_weeklyBookingId_status_idx" ON "NotificationDelivery"("weeklyBookingId", "status");

-- CreateIndex
CREATE INDEX "NotificationDelivery_userId_createdAt_idx" ON "NotificationDelivery"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "NotificationDelivery_provider_providerMessageId_idx" ON "NotificationDelivery"("provider", "providerMessageId");

-- CreateIndex
CREATE INDEX "NotificationDelivery_orderId_status_idx" ON "NotificationDelivery"("orderId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "NotificationPreference_userId_key" ON "NotificationPreference"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "Event_slug_key" ON "Event"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Event_idempotencyKey_key" ON "Event"("idempotencyKey");

-- CreateIndex
CREATE INDEX "Event_status_startDate_idx" ON "Event"("status", "startDate");

-- CreateIndex
CREATE INDEX "Event_featured_status_idx" ON "Event"("featured", "status");

-- CreateIndex
CREATE INDEX "Event_showInHero_status_idx" ON "Event"("showInHero", "status");

-- CreateIndex
CREATE INDEX "Event_type_idx" ON "Event"("type");

-- CreateIndex
CREATE INDEX "Event_createdById_idx" ON "Event"("createdById");

-- CreateIndex
CREATE INDEX "EventSession_eventId_sessionDate_idx" ON "EventSession"("eventId", "sessionDate");

-- CreateIndex
CREATE INDEX "EventSession_roomId_startsAt_idx" ON "EventSession"("roomId", "startsAt");

-- CreateIndex
CREATE UNIQUE INDEX "EventSession_id_eventId_key" ON "EventSession"("id", "eventId");

-- CreateIndex
CREATE INDEX "EventTicketType_eventId_isActive_idx" ON "EventTicketType"("eventId", "isActive");

-- CreateIndex
CREATE INDEX "EventTicketType_salesStartAt_salesEndAt_idx" ON "EventTicketType"("salesStartAt", "salesEndAt");

-- CreateIndex
CREATE UNIQUE INDEX "EventTicketType_eventId_name_key" ON "EventTicketType"("eventId", "name");

-- CreateIndex
CREATE UNIQUE INDEX "EventTicketType_id_eventId_key" ON "EventTicketType"("id", "eventId");

-- CreateIndex
CREATE INDEX "EventTicketSession_sessionId_idx" ON "EventTicketSession"("sessionId");

-- CreateIndex
CREATE UNIQUE INDEX "EventBooking_bookingReference_key" ON "EventBooking"("bookingReference");

-- CreateIndex
CREATE INDEX "EventBooking_eventId_status_idx" ON "EventBooking"("eventId", "status");

-- CreateIndex
CREATE INDEX "EventBooking_userId_idx" ON "EventBooking"("userId");

-- CreateIndex
CREATE INDEX "EventBooking_guestEmail_idx" ON "EventBooking"("guestEmail");

-- CreateIndex
CREATE INDEX "EventBooking_paymentStatus_idx" ON "EventBooking"("paymentStatus");

-- CreateIndex
CREATE INDEX "EventBooking_orderId_idx" ON "EventBooking"("orderId");

-- CreateIndex
CREATE UNIQUE INDEX "EventBooking_id_eventId_key" ON "EventBooking"("id", "eventId");

-- CreateIndex
CREATE UNIQUE INDEX "EventBookingItem_orderItemId_key" ON "EventBookingItem"("orderItemId");

-- CreateIndex
CREATE INDEX "EventBookingItem_ticketTypeId_idx" ON "EventBookingItem"("ticketTypeId");

-- CreateIndex
CREATE UNIQUE INDEX "EventBookingItem_bookingId_ticketTypeId_key" ON "EventBookingItem"("bookingId", "ticketTypeId");

-- CreateIndex
CREATE UNIQUE INDEX "Order_reference_key" ON "Order"("reference");

-- CreateIndex
CREATE UNIQUE INDEX "Order_recoveryTokenHash_key" ON "Order"("recoveryTokenHash");

-- CreateIndex
CREATE UNIQUE INDEX "Order_idempotencyKey_key" ON "Order"("idempotencyKey");

-- CreateIndex
CREATE INDEX "Order_guestEmail_idx" ON "Order"("guestEmail");

-- CreateIndex
CREATE INDEX "Order_status_expiresAt_idx" ON "Order"("status", "expiresAt");

-- CreateIndex
CREATE INDEX "Order_paymentStatus_idx" ON "Order"("paymentStatus");

-- CreateIndex
CREATE INDEX "Order_createdAt_idx" ON "Order"("createdAt");

-- CreateIndex
CREATE INDEX "Order_status_lastActivityAt_idx" ON "Order"("status", "lastActivityAt");

-- CreateIndex
CREATE INDEX "Order_paymentStatus_paymentDueAt_idx" ON "Order"("paymentStatus", "paymentDueAt");

-- CreateIndex
CREATE INDEX "Order_userId_createdAt_idx" ON "Order"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "OrderItem_orderId_idx" ON "OrderItem"("orderId");

-- CreateIndex
CREATE INDEX "OrderItem_type_productId_idx" ON "OrderItem"("type", "productId");

-- CreateIndex
CREATE INDEX "OrderItem_status_idx" ON "OrderItem"("status");

-- CreateIndex
CREATE INDEX "OrderItem_serviceDate_idx" ON "OrderItem"("serviceDate");

-- CreateIndex
CREATE INDEX "OrderItem_studioRentalId_type_idx" ON "OrderItem"("studioRentalId", "type");

-- CreateIndex
CREATE UNIQUE INDEX "Payment_reference_key" ON "Payment"("reference");

-- CreateIndex
CREATE UNIQUE INDEX "Payment_stripeCheckoutSessionId_key" ON "Payment"("stripeCheckoutSessionId");

-- CreateIndex
CREATE UNIQUE INDEX "Payment_stripePaymentIntentId_key" ON "Payment"("stripePaymentIntentId");

-- CreateIndex
CREATE UNIQUE INDEX "Payment_stripeChargeId_key" ON "Payment"("stripeChargeId");

-- CreateIndex
CREATE UNIQUE INDEX "Payment_idempotencyKey_key" ON "Payment"("idempotencyKey");

-- CreateIndex
CREATE INDEX "Payment_orderId_status_idx" ON "Payment"("orderId", "status");

-- CreateIndex
CREATE INDEX "Payment_provider_status_idx" ON "Payment"("provider", "status");

-- CreateIndex
CREATE INDEX "Payment_stripeCustomerId_idx" ON "Payment"("stripeCustomerId");

-- CreateIndex
CREATE INDEX "Payment_createdAt_idx" ON "Payment"("createdAt");

-- CreateIndex
CREATE INDEX "Payment_isLiveMode_status_idx" ON "Payment"("isLiveMode", "status");

-- CreateIndex
CREATE UNIQUE INDEX "Refund_reference_key" ON "Refund"("reference");

-- CreateIndex
CREATE UNIQUE INDEX "Refund_stripeRefundId_key" ON "Refund"("stripeRefundId");

-- CreateIndex
CREATE UNIQUE INDEX "Refund_idempotencyKey_key" ON "Refund"("idempotencyKey");

-- CreateIndex
CREATE INDEX "Refund_paymentId_status_idx" ON "Refund"("paymentId", "status");

-- CreateIndex
CREATE INDEX "Refund_status_createdAt_idx" ON "Refund"("status", "createdAt");

-- CreateIndex
CREATE INDEX "Refund_requestedById_idx" ON "Refund"("requestedById");

-- CreateIndex
CREATE INDEX "Refund_approvedById_idx" ON "Refund"("approvedById");

-- CreateIndex
CREATE INDEX "PaymentWebhookEvent_status_nextAttemptAt_idx" ON "PaymentWebhookEvent"("status", "nextAttemptAt");

-- CreateIndex
CREATE INDEX "PaymentWebhookEvent_status_lockedUntil_idx" ON "PaymentWebhookEvent"("status", "lockedUntil");

-- CreateIndex
CREATE INDEX "PaymentWebhookEvent_eventType_idx" ON "PaymentWebhookEvent"("eventType");

-- CreateIndex
CREATE INDEX "PaymentWebhookEvent_providerObjectId_idx" ON "PaymentWebhookEvent"("providerObjectId");

-- CreateIndex
CREATE INDEX "PaymentWebhookEvent_receivedAt_idx" ON "PaymentWebhookEvent"("receivedAt");

-- CreateIndex
CREATE UNIQUE INDEX "PaymentWebhookEvent_provider_isLiveMode_providerEventId_key" ON "PaymentWebhookEvent"("provider", "isLiveMode", "providerEventId");

-- CreateIndex
CREATE UNIQUE INDEX "MembershipPlan_slug_key" ON "MembershipPlan"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "MembershipPlan_stripeTestProductId_key" ON "MembershipPlan"("stripeTestProductId");

-- CreateIndex
CREATE UNIQUE INDEX "MembershipPlan_stripeTestPriceId_key" ON "MembershipPlan"("stripeTestPriceId");

-- CreateIndex
CREATE UNIQUE INDEX "MembershipPlan_stripeLiveProductId_key" ON "MembershipPlan"("stripeLiveProductId");

-- CreateIndex
CREATE UNIQUE INDEX "MembershipPlan_stripeLivePriceId_key" ON "MembershipPlan"("stripeLivePriceId");

-- CreateIndex
CREATE INDEX "MembershipPlan_isActive_isPublic_sortOrder_idx" ON "MembershipPlan"("isActive", "isPublic", "sortOrder");

-- CreateIndex
CREATE INDEX "MembershipPlan_type_idx" ON "MembershipPlan"("type");

-- CreateIndex
CREATE UNIQUE INDEX "MembershipSubscription_reference_key" ON "MembershipSubscription"("reference");

-- CreateIndex
CREATE UNIQUE INDEX "MembershipSubscription_stripeSubscriptionId_key" ON "MembershipSubscription"("stripeSubscriptionId");

-- CreateIndex
CREATE UNIQUE INDEX "MembershipSubscription_idempotencyKey_key" ON "MembershipSubscription"("idempotencyKey");

-- CreateIndex
CREATE INDEX "MembershipSubscription_userId_status_idx" ON "MembershipSubscription"("userId", "status");

-- CreateIndex
CREATE INDEX "MembershipSubscription_planId_status_idx" ON "MembershipSubscription"("planId", "status");

-- CreateIndex
CREATE INDEX "MembershipSubscription_status_nextBillingAt_idx" ON "MembershipSubscription"("status", "nextBillingAt");

-- CreateIndex
CREATE INDEX "MembershipSubscription_status_expiresAt_idx" ON "MembershipSubscription"("status", "expiresAt");

-- CreateIndex
CREATE INDEX "MembershipSubscription_status_currentPeriodEnd_idx" ON "MembershipSubscription"("status", "currentPeriodEnd");

-- CreateIndex
CREATE INDEX "MembershipSubscription_stripeCustomerId_idx" ON "MembershipSubscription"("stripeCustomerId");

-- CreateIndex
CREATE INDEX "MembershipSubscription_isLiveMode_status_idx" ON "MembershipSubscription"("isLiveMode", "status");

-- CreateIndex
CREATE INDEX "MembershipParticipant_userId_status_idx" ON "MembershipParticipant"("userId", "status");

-- CreateIndex
CREATE INDEX "MembershipParticipant_subscriptionId_status_idx" ON "MembershipParticipant"("subscriptionId", "status");

-- CreateIndex
CREATE INDEX "MembershipParticipant_status_accessEndsAt_idx" ON "MembershipParticipant"("status", "accessEndsAt");

-- CreateIndex
CREATE UNIQUE INDEX "MembershipParticipant_subscriptionId_userId_key" ON "MembershipParticipant"("subscriptionId", "userId");

-- CreateIndex
CREATE UNIQUE INDEX "MembershipEntitlement_allocationKey_key" ON "MembershipEntitlement"("allocationKey");

-- CreateIndex
CREATE INDEX "MembershipEntitlement_subscriptionId_status_idx" ON "MembershipEntitlement"("subscriptionId", "status");

-- CreateIndex
CREATE INDEX "MembershipEntitlement_participantId_status_idx" ON "MembershipEntitlement"("participantId", "status");

-- CreateIndex
CREATE INDEX "MembershipEntitlement_type_status_idx" ON "MembershipEntitlement"("type", "status");

-- CreateIndex
CREATE INDEX "MembershipEntitlement_status_periodEnd_idx" ON "MembershipEntitlement"("status", "periodEnd");

-- CreateIndex
CREATE INDEX "MembershipEntitlement_subscriptionId_type_periodStart_idx" ON "MembershipEntitlement"("subscriptionId", "type", "periodStart");

-- CreateIndex
CREATE UNIQUE INDEX "MembershipUsage_idempotencyKey_key" ON "MembershipUsage"("idempotencyKey");

-- CreateIndex
CREATE INDEX "MembershipUsage_entitlementId_createdAt_idx" ON "MembershipUsage"("entitlementId", "createdAt");

-- CreateIndex
CREATE INDEX "MembershipUsage_participantId_createdAt_idx" ON "MembershipUsage"("participantId", "createdAt");

-- CreateIndex
CREATE INDEX "MembershipUsage_source_sourceId_idx" ON "MembershipUsage"("source", "sourceId");

-- CreateIndex
CREATE INDEX "MembershipUsage_weeklyClassBookingId_idx" ON "MembershipUsage"("weeklyClassBookingId");

-- CreateIndex
CREATE INDEX "MembershipUsage_orderItemId_idx" ON "MembershipUsage"("orderItemId");

-- CreateIndex
CREATE INDEX "MembershipUsage_recordedById_idx" ON "MembershipUsage"("recordedById");

-- CreateIndex
CREATE UNIQUE INDEX "MembershipBilling_reference_key" ON "MembershipBilling"("reference");

-- CreateIndex
CREATE UNIQUE INDEX "MembershipBilling_orderItemId_key" ON "MembershipBilling"("orderItemId");

-- CreateIndex
CREATE UNIQUE INDEX "MembershipBilling_stripeInvoiceId_key" ON "MembershipBilling"("stripeInvoiceId");

-- CreateIndex
CREATE UNIQUE INDEX "MembershipBilling_idempotencyKey_key" ON "MembershipBilling"("idempotencyKey");

-- CreateIndex
CREATE INDEX "MembershipBilling_subscriptionId_status_idx" ON "MembershipBilling"("subscriptionId", "status");

-- CreateIndex
CREATE INDEX "MembershipBilling_subscriptionId_periodStart_idx" ON "MembershipBilling"("subscriptionId", "periodStart");

-- CreateIndex
CREATE INDEX "MembershipBilling_status_dueAt_idx" ON "MembershipBilling"("status", "dueAt");

-- CreateIndex
CREATE INDEX "MembershipBilling_provider_status_idx" ON "MembershipBilling"("provider", "status");

-- CreateIndex
CREATE INDEX "MembershipBilling_createdAt_idx" ON "MembershipBilling"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "PrivateLessonPackage_slug_key" ON "PrivateLessonPackage"("slug");

-- CreateIndex
CREATE INDEX "PrivateLessonPackage_isActive_isPublic_sortOrder_idx" ON "PrivateLessonPackage"("isActive", "isPublic", "sortOrder");

-- CreateIndex
CREATE INDEX "PrivateLessonPackage_type_idx" ON "PrivateLessonPackage"("type");

-- CreateIndex
CREATE UNIQUE INDEX "PrivateLessonPurchase_reference_key" ON "PrivateLessonPurchase"("reference");

-- CreateIndex
CREATE UNIQUE INDEX "PrivateLessonPurchase_orderItemId_key" ON "PrivateLessonPurchase"("orderItemId");

-- CreateIndex
CREATE UNIQUE INDEX "PrivateLessonPurchase_idempotencyKey_key" ON "PrivateLessonPurchase"("idempotencyKey");

-- CreateIndex
CREATE INDEX "PrivateLessonPurchase_userId_status_idx" ON "PrivateLessonPurchase"("userId", "status");

-- CreateIndex
CREATE INDEX "PrivateLessonPurchase_packageId_status_idx" ON "PrivateLessonPurchase"("packageId", "status");

-- CreateIndex
CREATE INDEX "PrivateLessonPurchase_preferredInstructorId_status_idx" ON "PrivateLessonPurchase"("preferredInstructorId", "status");

-- CreateIndex
CREATE INDEX "PrivateLessonPurchase_status_expiresAt_idx" ON "PrivateLessonPurchase"("status", "expiresAt");

-- CreateIndex
CREATE INDEX "PrivateLessonPurchase_createdAt_idx" ON "PrivateLessonPurchase"("createdAt");

-- CreateIndex
CREATE INDEX "InstructorAvailability_instructorId_dayOfWeek_isActive_idx" ON "InstructorAvailability"("instructorId", "dayOfWeek", "isActive");

-- CreateIndex
CREATE INDEX "InstructorAvailability_roomId_dayOfWeek_isActive_idx" ON "InstructorAvailability"("roomId", "dayOfWeek", "isActive");

-- CreateIndex
CREATE INDEX "InstructorAvailability_effectiveFrom_effectiveUntil_idx" ON "InstructorAvailability"("effectiveFrom", "effectiveUntil");

-- CreateIndex
CREATE INDEX "InstructorAvailabilityException_instructorId_isActive_start_idx" ON "InstructorAvailabilityException"("instructorId", "isActive", "startsAt", "endsAt");

-- CreateIndex
CREATE INDEX "InstructorAvailabilityException_roomId_startsAt_endsAt_idx" ON "InstructorAvailabilityException"("roomId", "startsAt", "endsAt");

-- CreateIndex
CREATE INDEX "InstructorAvailabilityException_type_isActive_idx" ON "InstructorAvailabilityException"("type", "isActive");

-- CreateIndex
CREATE INDEX "InstructorAvailabilityException_createdById_idx" ON "InstructorAvailabilityException"("createdById");

-- CreateIndex
CREATE INDEX "InstructorAvailabilityException_cancelledById_idx" ON "InstructorAvailabilityException"("cancelledById");

-- CreateIndex
CREATE UNIQUE INDEX "PrivateLessonReservation_reference_key" ON "PrivateLessonReservation"("reference");

-- CreateIndex
CREATE UNIQUE INDEX "PrivateLessonReservation_orderItemId_key" ON "PrivateLessonReservation"("orderItemId");

-- CreateIndex
CREATE UNIQUE INDEX "PrivateLessonReservation_idempotencyKey_key" ON "PrivateLessonReservation"("idempotencyKey");

-- CreateIndex
CREATE INDEX "PrivateLessonReservation_customerId_status_idx" ON "PrivateLessonReservation"("customerId", "status");

-- CreateIndex
CREATE INDEX "PrivateLessonReservation_instructorId_startsAt_endsAt_idx" ON "PrivateLessonReservation"("instructorId", "startsAt", "endsAt");

-- CreateIndex
CREATE INDEX "PrivateLessonReservation_assistantId_startsAt_endsAt_idx" ON "PrivateLessonReservation"("assistantId", "startsAt", "endsAt");

-- CreateIndex
CREATE INDEX "PrivateLessonReservation_roomId_startsAt_endsAt_idx" ON "PrivateLessonReservation"("roomId", "startsAt", "endsAt");

-- CreateIndex
CREATE INDEX "PrivateLessonReservation_purchaseId_status_idx" ON "PrivateLessonReservation"("purchaseId", "status");

-- CreateIndex
CREATE INDEX "PrivateLessonReservation_membershipEntitlementId_status_idx" ON "PrivateLessonReservation"("membershipEntitlementId", "status");

-- CreateIndex
CREATE INDEX "PrivateLessonReservation_status_holdExpiresAt_idx" ON "PrivateLessonReservation"("status", "holdExpiresAt");

-- CreateIndex
CREATE INDEX "PrivateLessonReservation_status_startsAt_idx" ON "PrivateLessonReservation"("status", "startsAt");

-- CreateIndex
CREATE INDEX "PrivateLessonParticipant_reservationId_status_idx" ON "PrivateLessonParticipant"("reservationId", "status");

-- CreateIndex
CREATE INDEX "PrivateLessonParticipant_userId_status_idx" ON "PrivateLessonParticipant"("userId", "status");

-- CreateIndex
CREATE INDEX "PrivateLessonParticipant_attendanceMarkedById_idx" ON "PrivateLessonParticipant"("attendanceMarkedById");

-- CreateIndex
CREATE UNIQUE INDEX "PrivateLessonParticipant_reservationId_userId_key" ON "PrivateLessonParticipant"("reservationId", "userId");

-- AddForeignKey
ALTER TABLE "Session" ADD CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DanceClass" ADD CONSTRAINT "DanceClass_instructorId_fkey" FOREIGN KEY ("instructorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DanceClass" ADD CONSTRAINT "DanceClass_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "StudioRoom"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Booking" ADD CONSTRAINT "Booking_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Booking" ADD CONSTRAINT "Booking_danceClassId_fkey" FOREIGN KEY ("danceClassId") REFERENCES "DanceClass"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WeeklyClass" ADD CONSTRAINT "WeeklyClass_instructorId_fkey" FOREIGN KEY ("instructorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WeeklyClass" ADD CONSTRAINT "WeeklyClass_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "StudioRoom"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WeeklyClassBooking" ADD CONSTRAINT "WeeklyClassBooking_weeklyClassId_fkey" FOREIGN KEY ("weeklyClassId") REFERENCES "WeeklyClass"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WeeklyClassBooking" ADD CONSTRAINT "WeeklyClassBooking_orderItemId_fkey" FOREIGN KEY ("orderItemId") REFERENCES "OrderItem"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StudioCancellation" ADD CONSTRAINT "StudioCancellation_cancelledById_fkey" FOREIGN KEY ("cancelledById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StudioCancellation" ADD CONSTRAINT "StudioCancellation_restoredById_fkey" FOREIGN KEY ("restoredById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClassCancellation" ADD CONSTRAINT "ClassCancellation_weeklyClassId_fkey" FOREIGN KEY ("weeklyClassId") REFERENCES "WeeklyClass"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClassCancellation" ADD CONSTRAINT "ClassCancellation_cancelledById_fkey" FOREIGN KEY ("cancelledById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClassCancellation" ADD CONSTRAINT "ClassCancellation_restoredById_fkey" FOREIGN KEY ("restoredById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RentalRate" ADD CONSTRAINT "RentalRate_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "StudioRoom"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RentalRate" ADD CONSTRAINT "RentalRate_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "RentalCategory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StudioRental" ADD CONSTRAINT "StudioRental_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StudioRental" ADD CONSTRAINT "StudioRental_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "RentalCategory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StudioRental" ADD CONSTRAINT "StudioRental_approvedById_fkey" FOREIGN KEY ("approvedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StudioRental" ADD CONSTRAINT "StudioRental_seriesId_fkey" FOREIGN KEY ("seriesId") REFERENCES "RentalSeries"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RentalRoom" ADD CONSTRAINT "RentalRoom_rentalId_fkey" FOREIGN KEY ("rentalId") REFERENCES "StudioRental"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RentalRoom" ADD CONSTRAINT "RentalRoom_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "StudioRoom"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RentalPayment" ADD CONSTRAINT "RentalPayment_rentalId_fkey" FOREIGN KEY ("rentalId") REFERENCES "StudioRental"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RentalPayment" ADD CONSTRAINT "RentalPayment_recordedById_fkey" FOREIGN KEY ("recordedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RentalPayment" ADD CONSTRAINT "RentalPayment_paymentId_fkey" FOREIGN KEY ("paymentId") REFERENCES "Payment"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RoomBlock" ADD CONSTRAINT "RoomBlock_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "StudioRoom"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RoomOperatingHours" ADD CONSTRAINT "RoomOperatingHours_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "StudioRoom"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_weeklyBookingId_fkey" FOREIGN KEY ("weeklyBookingId") REFERENCES "WeeklyClassBooking"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NotificationDelivery" ADD CONSTRAINT "NotificationDelivery_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NotificationDelivery" ADD CONSTRAINT "NotificationDelivery_weeklyBookingId_fkey" FOREIGN KEY ("weeklyBookingId") REFERENCES "WeeklyClassBooking"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NotificationDelivery" ADD CONSTRAINT "NotificationDelivery_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NotificationPreference" ADD CONSTRAINT "NotificationPreference_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Event" ADD CONSTRAINT "Event_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EventSession" ADD CONSTRAINT "EventSession_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "Event"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EventSession" ADD CONSTRAINT "EventSession_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "StudioRoom"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EventTicketType" ADD CONSTRAINT "EventTicketType_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "Event"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EventTicketSession" ADD CONSTRAINT "EventTicketSession_ticketTypeId_eventId_fkey" FOREIGN KEY ("ticketTypeId", "eventId") REFERENCES "EventTicketType"("id", "eventId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EventTicketSession" ADD CONSTRAINT "EventTicketSession_sessionId_eventId_fkey" FOREIGN KEY ("sessionId", "eventId") REFERENCES "EventSession"("id", "eventId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EventBooking" ADD CONSTRAINT "EventBooking_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "Event"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EventBooking" ADD CONSTRAINT "EventBooking_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EventBooking" ADD CONSTRAINT "EventBooking_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EventBookingItem" ADD CONSTRAINT "EventBookingItem_bookingId_eventId_fkey" FOREIGN KEY ("bookingId", "eventId") REFERENCES "EventBooking"("id", "eventId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EventBookingItem" ADD CONSTRAINT "EventBookingItem_ticketTypeId_eventId_fkey" FOREIGN KEY ("ticketTypeId", "eventId") REFERENCES "EventTicketType"("id", "eventId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EventBookingItem" ADD CONSTRAINT "EventBookingItem_orderItemId_fkey" FOREIGN KEY ("orderItemId") REFERENCES "OrderItem"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Order" ADD CONSTRAINT "Order_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrderItem" ADD CONSTRAINT "OrderItem_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrderItem" ADD CONSTRAINT "OrderItem_studioRentalId_fkey" FOREIGN KEY ("studioRentalId") REFERENCES "StudioRental"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Refund" ADD CONSTRAINT "Refund_paymentId_fkey" FOREIGN KEY ("paymentId") REFERENCES "Payment"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MembershipSubscription" ADD CONSTRAINT "MembershipSubscription_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MembershipSubscription" ADD CONSTRAINT "MembershipSubscription_planId_fkey" FOREIGN KEY ("planId") REFERENCES "MembershipPlan"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MembershipParticipant" ADD CONSTRAINT "MembershipParticipant_subscriptionId_fkey" FOREIGN KEY ("subscriptionId") REFERENCES "MembershipSubscription"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MembershipParticipant" ADD CONSTRAINT "MembershipParticipant_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MembershipEntitlement" ADD CONSTRAINT "MembershipEntitlement_subscriptionId_fkey" FOREIGN KEY ("subscriptionId") REFERENCES "MembershipSubscription"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MembershipEntitlement" ADD CONSTRAINT "MembershipEntitlement_participantId_fkey" FOREIGN KEY ("participantId") REFERENCES "MembershipParticipant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MembershipUsage" ADD CONSTRAINT "MembershipUsage_entitlementId_fkey" FOREIGN KEY ("entitlementId") REFERENCES "MembershipEntitlement"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MembershipUsage" ADD CONSTRAINT "MembershipUsage_participantId_fkey" FOREIGN KEY ("participantId") REFERENCES "MembershipParticipant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MembershipUsage" ADD CONSTRAINT "MembershipUsage_weeklyClassBookingId_fkey" FOREIGN KEY ("weeklyClassBookingId") REFERENCES "WeeklyClassBooking"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MembershipUsage" ADD CONSTRAINT "MembershipUsage_orderItemId_fkey" FOREIGN KEY ("orderItemId") REFERENCES "OrderItem"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MembershipUsage" ADD CONSTRAINT "MembershipUsage_recordedById_fkey" FOREIGN KEY ("recordedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MembershipBilling" ADD CONSTRAINT "MembershipBilling_subscriptionId_fkey" FOREIGN KEY ("subscriptionId") REFERENCES "MembershipSubscription"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MembershipBilling" ADD CONSTRAINT "MembershipBilling_orderItemId_fkey" FOREIGN KEY ("orderItemId") REFERENCES "OrderItem"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PrivateLessonPurchase" ADD CONSTRAINT "PrivateLessonPurchase_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PrivateLessonPurchase" ADD CONSTRAINT "PrivateLessonPurchase_packageId_fkey" FOREIGN KEY ("packageId") REFERENCES "PrivateLessonPackage"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PrivateLessonPurchase" ADD CONSTRAINT "PrivateLessonPurchase_orderItemId_fkey" FOREIGN KEY ("orderItemId") REFERENCES "OrderItem"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PrivateLessonPurchase" ADD CONSTRAINT "PrivateLessonPurchase_preferredInstructorId_fkey" FOREIGN KEY ("preferredInstructorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InstructorAvailability" ADD CONSTRAINT "InstructorAvailability_instructorId_fkey" FOREIGN KEY ("instructorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InstructorAvailability" ADD CONSTRAINT "InstructorAvailability_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "StudioRoom"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InstructorAvailabilityException" ADD CONSTRAINT "InstructorAvailabilityException_instructorId_fkey" FOREIGN KEY ("instructorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InstructorAvailabilityException" ADD CONSTRAINT "InstructorAvailabilityException_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "StudioRoom"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InstructorAvailabilityException" ADD CONSTRAINT "InstructorAvailabilityException_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InstructorAvailabilityException" ADD CONSTRAINT "InstructorAvailabilityException_cancelledById_fkey" FOREIGN KEY ("cancelledById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PrivateLessonReservation" ADD CONSTRAINT "PrivateLessonReservation_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PrivateLessonReservation" ADD CONSTRAINT "PrivateLessonReservation_instructorId_fkey" FOREIGN KEY ("instructorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PrivateLessonReservation" ADD CONSTRAINT "PrivateLessonReservation_assistantId_fkey" FOREIGN KEY ("assistantId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PrivateLessonReservation" ADD CONSTRAINT "PrivateLessonReservation_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "StudioRoom"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PrivateLessonReservation" ADD CONSTRAINT "PrivateLessonReservation_purchaseId_fkey" FOREIGN KEY ("purchaseId") REFERENCES "PrivateLessonPurchase"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PrivateLessonReservation" ADD CONSTRAINT "PrivateLessonReservation_membershipEntitlementId_fkey" FOREIGN KEY ("membershipEntitlementId") REFERENCES "MembershipEntitlement"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PrivateLessonReservation" ADD CONSTRAINT "PrivateLessonReservation_orderItemId_fkey" FOREIGN KEY ("orderItemId") REFERENCES "OrderItem"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PrivateLessonReservation" ADD CONSTRAINT "PrivateLessonReservation_approvedById_fkey" FOREIGN KEY ("approvedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PrivateLessonReservation" ADD CONSTRAINT "PrivateLessonReservation_cancelledById_fkey" FOREIGN KEY ("cancelledById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PrivateLessonParticipant" ADD CONSTRAINT "PrivateLessonParticipant_reservationId_fkey" FOREIGN KEY ("reservationId") REFERENCES "PrivateLessonReservation"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PrivateLessonParticipant" ADD CONSTRAINT "PrivateLessonParticipant_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PrivateLessonParticipant" ADD CONSTRAINT "PrivateLessonParticipant_attendanceMarkedById_fkey" FOREIGN KEY ("attendanceMarkedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
