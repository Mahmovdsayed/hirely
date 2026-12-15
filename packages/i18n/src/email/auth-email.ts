type Locale = "en" | "ar"
type BetterAuthEmailKind = "verification" | "email-change" | "verified" | "password-reset" | "welcome"
type AuthEmailCopyShape = {
  subject: string
  title: string
  body: string
  action: string
  footer: string
}

export const authEmailCopy: Record<Locale, Record<BetterAuthEmailKind, AuthEmailCopyShape>> = {
  en: {
    verification: {
      subject: "Verify your Hirely email",
      title: "Verify your email address",
      body: "Thanks for joining Hirely. Confirm your email address to finish setting up your account.",
      action: "Verify email",
      footer: "If you did not create a Hirely account, you can ignore this email.",
    },
    "email-change": {
      subject: "Confirm your new Hirely email",
      title: "Confirm your new email address",
      body: "Confirm this email address to finish changing the email on your Hirely account.",
      action: "Confirm email change",
      footer: "If you did not request this change, you can ignore this email.",
    },
    verified: {
      subject: "Your Hirely email is verified",
      title: "Email verified",
      body: "Your email address has been verified. You can now sign in to Hirely.",
      action: "Open Hirely",
      footer: "Thanks for being part of Hirely.",
    },
    "password-reset": {
      subject: "Reset your Hirely password",
      title: "Reset your password",
      body: "We received a request to reset the password for your Hirely account. This link expires in 1 hour.",
      action: "Reset password",
      footer: "If you did not request a password reset, you can ignore this email.",
    },
    welcome: {
      subject: "Welcome to Hirely",
      title: "Welcome to Hirely",
      body: "Your account is ready. Explore opportunities and take the next step in your career with Hirely.",
      action: "Explore Hirely",
      footer: "We’re glad you’re here.",
    },
  },
  ar: {
    verification: {
      subject: "تأكيد بريدك الإلكتروني في Hirely",
      title: "أكد بريدك الإلكتروني",
      body: "شكرًا لانضمامك إلى Hirely. أكد بريدك الإلكتروني لإكمال إعداد حسابك.",
      action: "تأكيد البريد الإلكتروني",
      footer: "إذا لم تنشئ حسابًا على Hirely، يمكنك تجاهل هذه الرسالة.",
    },
    "email-change": {
      subject: "أكد بريدك الإلكتروني الجديد في Hirely",
      title: "أكد بريدك الإلكتروني الجديد",
      body: "أكد هذا البريد الإلكتروني لإكمال تغييره في حسابك على Hirely.",
      action: "تأكيد تغيير البريد",
      footer: "إذا لم تطلب هذا التغيير، يمكنك تجاهل هذه الرسالة.",
    },
    verified: {
      subject: "تم تأكيد بريدك الإلكتروني في Hirely",
      title: "تم تأكيد البريد الإلكتروني",
      body: "تم تأكيد بريدك الإلكتروني. يمكنك الآن تسجيل الدخول إلى Hirely.",
      action: "افتح Hirely",
      footer: "شكرًا لكونك جزءًا من Hirely.",
    },
    "password-reset": {
      subject: "إعادة تعيين كلمة مرور Hirely",
      title: "أعد تعيين كلمة المرور",
      body: "تلقينا طلبًا لإعادة تعيين كلمة مرور حسابك على Hirely. تنتهي صلاحية هذا الرابط خلال ساعة واحدة.",
      action: "إعادة تعيين كلمة المرور",
      footer: "إذا لم تطلب إعادة تعيين كلمة المرور، يمكنك تجاهل هذه الرسالة.",
    },
    welcome: {
      subject: "مرحبًا بك في Hirely",
      title: "مرحبًا بك في Hirely",
      body: "أصبح حسابك جاهزًا. استكشف الفرص واتخذ خطوتك المهنية التالية مع Hirely.",
      action: "استكشف Hirely",
      footer: "يسعدنا انضمامك إلينا.",
    },
  },
}
