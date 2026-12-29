import { locales } from "@better-auth/i18n"

const ar: Record<string, string> = {
  ...locales.ar,

  // core
  ID_TOKEN_NOT_SUPPORTED: "رمز الهوية غير مدعوم",
  CHANGE_EMAIL_DISABLED: "تغيير البريد الإلكتروني معطل",
  CROSS_SITE_NAVIGATION_LOGIN_BLOCKED: "تم حظر تسجيل الدخول من موقع آخر لأنه قد يكون هجوم CSRF",
  INVALID_ORIGIN: "مصدر الطلب غير صالح",
  INVALID_CALLBACK_URL: "رابط العودة غير صالح",
  INVALID_REDIRECT_URL: "رابط إعادة التوجيه غير صالح",
  INVALID_ERROR_CALLBACK_URL: "رابط العودة عند الخطأ غير صالح",
  INVALID_NEW_USER_CALLBACK_URL: "رابط عودة المستخدم الجديد غير صالح",
  MISSING_OR_NULL_ORIGIN: "مصدر الطلب مفقود",
  CALLBACK_URL_REQUIRED: "رابط العودة مطلوب",
  FAILED_TO_CREATE_VERIFICATION: "تعذر إنشاء رمز التحقق",
  FIELD_NOT_ALLOWED: "لا يُسمح بتعيين هذا الحقل",
  ASYNC_VALIDATION_NOT_SUPPORTED: "التحقق غير المتزامن غير مدعوم",
  METHOD_NOT_ALLOWED_DEFER_SESSION_REQUIRED: "يتطلب طلب POST تفعيل تأجيل تحديث الجلسة",
  BODY_MUST_BE_AN_OBJECT: "يجب أن يكون محتوى الطلب كائنًا",

  // passwords and captcha
  PASSWORD_COMPROMISED: "كلمة المرور هذه مسربة. يرجى اختيار كلمة مرور أخرى",
  VERIFICATION_FAILED: "فشل التحقق من اختبار CAPTCHA",
  MISSING_RESPONSE: "رد اختبار CAPTCHA مفقود",
  UNEXPECTED_ERROR: "حدث خطأ غير متوقع",

  // username
  INVALID_USERNAME_OR_PASSWORD: "اسم المستخدم أو كلمة المرور غير صحيحة",
  USERNAME_IS_ALREADY_TAKEN: "اسم المستخدم مستخدم بالفعل. يرجى اختيار اسم آخر",
  USERNAME_TOO_SHORT: "اسم المستخدم قصير جدًا",
  USERNAME_TOO_LONG: "اسم المستخدم طويل جدًا",
  INVALID_USERNAME: "اسم المستخدم غير صالح",
  INVALID_DISPLAY_USERNAME: "اسم العرض غير صالح",
  USERNAME_IS_IMMUTABLE: "لا يمكن تغيير اسم المستخدم",
  INVALID_EMAIL_OR_PASSWORD: "خخخخخخ",
  // passkey
  ORIGIN_NOT_CONFIGURED: "لم يتم إعداد مصدر مفتاح المرور",
  CHALLENGE_NOT_FOUND: "لم يتم العثور على طلب التحقق",
  YOU_ARE_NOT_ALLOWED_TO_REGISTER_THIS_PASSKEY: "لا يُسمح لك بتسجيل مفتاح المرور هذا",
  FAILED_TO_VERIFY_REGISTRATION: "فشل التحقق من التسجيل",
  PASSKEY_NOT_FOUND: "لم يتم العثور على مفتاح المرور",
  AUTHENTICATION_FAILED: "فشلت المصادقة",
  UNABLE_TO_CREATE_SESSION: "تعذر إنشاء الجلسة",
  FAILED_TO_UPDATE_PASSKEY: "فشل تحديث مفتاح المرور",
  PREVIOUSLY_REGISTERED: "تم تسجيله من قبل",
  REGISTRATION_CANCELLED: "تم إلغاء التسجيل",
  AUTH_CANCELLED: "تم إلغاء المصادقة",
  UNKNOWN_ERROR: "حدث خطأ ما",
  SESSION_REQUIRED: "يتطلب تسجيل مفتاح المرور تسجيل الدخول",
  RESOLVE_USER_REQUIRED: "يتطلب تسجيل مفتاح المرور تسجيل الدخول أو تحديد المستخدم",
  RESOLVED_USER_INVALID: "المستخدم المحدد غير صالح",

  // device authorization
  INVALID_DEVICE_CODE: "رمز الجهاز غير صالح",
  EXPIRED_DEVICE_CODE: "انتهت صلاحية رمز الجهاز",
  EXPIRED_USER_CODE: "انتهت صلاحية رمز المستخدم",
  AUTHORIZATION_PENDING: "التفويض قيد الانتظار",
  ACCESS_DENIED: "تم رفض الوصول",
  INVALID_USER_CODE: "رمز المستخدم غير صالح",
  DEVICE_CODE_ALREADY_PROCESSED: "تمت معالجة رمز الجهاز بالفعل",
  DEVICE_CODE_NOT_CLAIMED: "لم يتم ربط رمز الجهاز بجلسة تحقق. سجّل الدخول وأدخل الرمز أولًا",
  POLLING_TOO_FREQUENTLY: "طلبات الاستعلام متكررة جدًا",
  INVALID_DEVICE_CODE_STATUS: "حالة رمز الجهاز غير صالحة",
  AUTHENTICATION_REQUIRED: "يجب تسجيل الدخول",

  // organization
  YOU_ARE_NOT_ALLOWED_TO_CREATE_A_NEW_ORGANIZATION: "لا يُسمح لك بإنشاء مؤسسة جديدة",
  YOU_HAVE_REACHED_THE_MAXIMUM_NUMBER_OF_ORGANIZATIONS: "لقد بلغت الحد الأقصى لعدد المؤسسات",
  ORGANIZATION_ALREADY_EXISTS: "المؤسسة موجودة بالفعل",
  ORGANIZATION_SLUG_ALREADY_TAKEN: "معرّف المؤسسة مستخدم بالفعل",
  ORGANIZATION_NOT_FOUND: "لم يتم العثور على المؤسسة",
  USER_IS_NOT_A_MEMBER_OF_THE_ORGANIZATION: "المستخدم ليس عضوًا في المؤسسة",
  YOU_ARE_NOT_ALLOWED_TO_UPDATE_THIS_ORGANIZATION: "لا يُسمح لك بتعديل هذه المؤسسة",
  YOU_ARE_NOT_ALLOWED_TO_DELETE_THIS_ORGANIZATION: "لا يُسمح لك بحذف هذه المؤسسة",
  NO_ACTIVE_ORGANIZATION: "لا توجد مؤسسة نشطة",
  USER_IS_ALREADY_A_MEMBER_OF_THIS_ORGANIZATION: "المستخدم عضو في هذه المؤسسة بالفعل",
  MEMBER_NOT_FOUND: "لم يتم العثور على العضو",
  ROLE_NOT_FOUND: "لم يتم العثور على الدور",
  YOU_ARE_NOT_ALLOWED_TO_CREATE_A_NEW_TEAM: "لا يُسمح لك بإنشاء فريق جديد",
  TEAM_ALREADY_EXISTS: "الفريق موجود بالفعل",
  TEAM_NOT_FOUND: "لم يتم العثور على الفريق",
  YOU_CANNOT_LEAVE_THE_ORGANIZATION_AS_THE_ONLY_OWNER: "لا يمكنك مغادرة المؤسسة لأنك المالك الوحيد",
  YOU_CANNOT_LEAVE_THE_ORGANIZATION_WITHOUT_AN_OWNER: "لا يمكنك ترك المؤسسة بدون مالك",
  YOU_ARE_NOT_ALLOWED_TO_DELETE_THIS_MEMBER: "لا يُسمح لك بحذف هذا العضو",
  YOU_ARE_NOT_ALLOWED_TO_INVITE_USERS_TO_THIS_ORGANIZATION: "لا يُسمح لك بدعوة مستخدمين إلى هذه المؤسسة",
  USER_IS_ALREADY_INVITED_TO_THIS_ORGANIZATION: "تمت دعوة المستخدم إلى هذه المؤسسة بالفعل",
  INVITATION_NOT_FOUND: "لم يتم العثور على الدعوة",
  YOU_ARE_NOT_THE_RECIPIENT_OF_THE_INVITATION: "هذه الدعوة ليست موجهة إليك",
  EMAIL_VERIFICATION_REQUIRED_BEFORE_ACCEPTING_OR_REJECTING_INVITATION: "يجب تأكيد البريد الإلكتروني قبل قبول الدعوة أو رفضها",
  EMAIL_VERIFICATION_REQUIRED_FOR_INVITATION: "يجب تأكيد البريد الإلكتروني لعرض الدعوات",
  YOU_ARE_NOT_ALLOWED_TO_CANCEL_THIS_INVITATION: "لا يُسمح لك بإلغاء هذه الدعوة",
  YOU_ARE_NOT_ALLOWED_TO_LIST_INVITATIONS: "لا يُسمح لك بعرض دعوات هذه المؤسسة",
  INVITER_IS_NO_LONGER_A_MEMBER_OF_THE_ORGANIZATION: "لم يعد صاحب الدعوة عضوًا في المؤسسة",
  YOU_ARE_NOT_ALLOWED_TO_INVITE_USER_WITH_THIS_ROLE: "لا يُسمح لك بدعوة مستخدم بهذا الدور",
  FAILED_TO_RETRIEVE_INVITATION: "تعذر جلب الدعوة",
  YOU_HAVE_REACHED_THE_MAXIMUM_NUMBER_OF_TEAMS: "لقد بلغت الحد الأقصى لعدد الفرق",
  UNABLE_TO_REMOVE_LAST_TEAM: "لا يمكن حذف الفريق الأخير",
  YOU_ARE_NOT_ALLOWED_TO_UPDATE_THIS_MEMBER: "لا يُسمح لك بتعديل هذا العضو",
  ORGANIZATION_MEMBERSHIP_LIMIT_REACHED: "بلغت المؤسسة الحد الأقصى للأعضاء",
  YOU_ARE_NOT_ALLOWED_TO_CREATE_TEAMS_IN_THIS_ORGANIZATION: "لا يُسمح لك بإنشاء فرق في هذه المؤسسة",
  YOU_ARE_NOT_ALLOWED_TO_DELETE_TEAMS_IN_THIS_ORGANIZATION: "لا يُسمح لك بحذف فرق في هذه المؤسسة",
  YOU_ARE_NOT_ALLOWED_TO_UPDATE_THIS_TEAM: "لا يُسمح لك بتعديل هذا الفريق",
  YOU_ARE_NOT_ALLOWED_TO_DELETE_THIS_TEAM: "لا يُسمح لك بحذف هذا الفريق",
  INVITATION_LIMIT_REACHED: "تم بلوغ الحد الأقصى للدعوات",
  TEAM_MEMBER_LIMIT_REACHED: "تم بلوغ الحد الأقصى لأعضاء الفريق",
  USER_IS_NOT_A_MEMBER_OF_THE_TEAM: "المستخدم ليس عضوًا في الفريق",
  YOU_CAN_NOT_ACCESS_THE_MEMBERS_OF_THIS_TEAM: "لا يُسمح لك بعرض أعضاء هذا الفريق",
  YOU_DO_NOT_HAVE_AN_ACTIVE_TEAM: "ليس لديك فريق نشط",
  YOU_ARE_NOT_ALLOWED_TO_CREATE_A_NEW_TEAM_MEMBER: "لا يُسمح لك بإضافة عضو جديد",
  YOU_ARE_NOT_ALLOWED_TO_REMOVE_A_TEAM_MEMBER: "لا يُسمح لك بإزالة عضو من الفريق",
  YOU_ARE_NOT_ALLOWED_TO_ACCESS_THIS_ORGANIZATION: "لا يُسمح لك بالوصول إلى هذه المؤسسة بصفتك مالكًا",
  YOU_ARE_NOT_A_MEMBER_OF_THIS_ORGANIZATION: "أنت لست عضوًا في هذه المؤسسة",
  MISSING_AC_INSTANCE: "لم يتم إعداد التحكم في الوصول على الخادم",
  YOU_MUST_BE_IN_AN_ORGANIZATION_TO_CREATE_A_ROLE: "يجب أن تكون ضمن مؤسسة لإنشاء دور",
  YOU_ARE_NOT_ALLOWED_TO_CREATE_A_ROLE: "لا يُسمح لك بإنشاء دور",
  YOU_ARE_NOT_ALLOWED_TO_UPDATE_A_ROLE: "لا يُسمح لك بتعديل الدور",
  YOU_ARE_NOT_ALLOWED_TO_DELETE_A_ROLE: "لا يُسمح لك بحذف الدور",
  YOU_ARE_NOT_ALLOWED_TO_READ_A_ROLE: "لا يُسمح لك بقراءة الدور",
  YOU_ARE_NOT_ALLOWED_TO_LIST_A_ROLE: "لا يُسمح لك بعرض قائمة الأدوار",
  YOU_ARE_NOT_ALLOWED_TO_GET_A_ROLE: "لا يُسمح لك بجلب الدور",
  TOO_MANY_ROLES: "تحتوي هذه المؤسسة على أدوار كثيرة جدًا",
  INVALID_RESOURCE: "تتضمن الصلاحيات موردًا غير صالح",
  ROLE_NAME_IS_ALREADY_TAKEN: "اسم الدور مستخدم بالفعل",
  INVALID_ROLE_NAME: "اسم الدور غير صالح",
  CANNOT_DELETE_A_PRE_DEFINED_ROLE: "لا يمكن حذف دور محدد مسبقًا",
  ROLE_IS_ASSIGNED_TO_MEMBERS: "لا يمكن حذف دور مسند إلى أعضاء. غيّر أدوارهم أولًا",
  INVALID_TEAM_ID: "يحتوي معرّف الفريق على رمز محجوز",
}

const translations: Record<string, Record<string, string>> = { ar }

function getLocale(request: Request) {
  const cookie = request.headers.get("cookie")?.match(/(?:^|;\s*)hirely_locale=([^;]+)/)?.[1]
  const header = request.headers.get("accept-language")?.split(",") ?? []
  return [request.headers.get("x-lang"), request.headers.get("lang"), cookie, ...header]
    .map((value) => value?.split(/[;-]/)[0]?.trim().toLowerCase())
    .find((value) => value === "en" || value === "ar")
}

async function translateError(request: Request, response: Response) {
  if (response.status < 400) return response

  const locale = getLocale(request)
  const body = await response
    .clone()
    .json()
    .catch(() => null)
  const message = locale ? translations[locale]?.[body?.code] : undefined
  if (!message) return response

  const headers = new Headers(response.headers)
  headers.delete("content-length")
  return Response.json({ ...body, message }, { status: response.status, headers })
}

export function withTranslatedErrors<T extends { handler: (request: Request) => Promise<Response> }>(auth: T): T {
  return {
    ...auth,
    handler: async (request: Request) => translateError(request, await auth.handler(request)),
  }
}
