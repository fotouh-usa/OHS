// ============================================================================
// Seeds & Auto-Population Helpers for HSE Technical Protection Committee
// داده‌های پایه و فراخوانی خودکار اطلاعات کارگاه و اعضا از منابع انسانی و سازمان
// ============================================================================

import {
  CommitteeMeeting,
  CommitteeMemberAttendee,
  CommitteeWorkshopHeader,
  Company,
  Employee,
  UserProfile
} from '../types';

export function buildWorkshopHeaderFromCompanyAndHR(
  company: Company,
  employees: Employee[]
): CommitteeWorkshopHeader {
  const activeEmployees = employees.filter(e => e.status !== 'inactive');
  const hrMale = activeEmployees.filter(e => e.gender === 'male').length;
  const hrFemale = activeEmployees.filter(e => e.gender === 'female').length;
  const hrTotal = activeEmployees.length;

  // Prefer company total employeeCount if HR sample subset is smaller, proportionally reflecting gender breakdown
  const totalWorkers = Math.max(company.employeeCount || 0, hrTotal);
  let maleWorkers = hrMale;
  let femaleWorkers = hrFemale;
  if (totalWorkers > hrTotal && hrTotal > 0) {
    const femaleRatio = hrFemale / hrTotal;
    femaleWorkers = Math.round(totalWorkers * femaleRatio);
    maleWorkers = Math.max(0, totalWorkers - femaleWorkers);
  } else if (totalWorkers > 0 && hrTotal === 0) {
    maleWorkers = totalWorkers;
    femaleWorkers = 0;
  }

  return {
    workshopName: company.nameFa,
    socialSecurityCode:
      company.socialSecurityCode ||
      (company.id === 'comp_foolad' ? '۰۳۱۲۴۸۹۱۰۲' : '۰۶۱۸۹۴۳۲۱۰'),
    activityType: company.industry,
    totalWorkers,
    maleWorkers,
    femaleWorkers,
    executiveUnit: 'کمیته حفاظت فنی و بهداشت کار (ماده ۹۳ قانون کار)',
    address: `${company.province}، ${company.city}، ${company.address}`,
    phone: company.phone,
    fax:
      company.fax ||
      (company.id === 'comp_foolad' ? '۰۲۸-۳۳۶۸۹۲۰۵' : '۰۶۱-۵۲۲۳۴۰۱۰'),
    email:
      company.email ||
      (company.id === 'comp_foolad'
        ? 'hse.committee@alborz-steel.ir'
        : 'hse.committee@payashimi.ir')
  };
}

export function buildDefaultCommitteeRoster(
  company: Company,
  users: UserProfile[],
  employees: Employee[]
): CommitteeMemberAttendee[] {
  const compUsers = users.filter(u => u.companyId === company.id || company.id === 'comp_foolad');
  const ceo = compUsers.find(u => u.role === 'ceo' || u.role === 'plant_manager');
  const hseMgr = compUsers.find(u => u.role === 'hse_manager');
  const ohEng = compUsers.find(u => u.role === 'oh_engineer');
  const supervisor = compUsers.find(u => u.role === 'unit_supervisor');
  const workerRepEmp = employees.find(e => e.status === 'active');

  const roster: CommitteeMemberAttendee[] = [
    {
      id: `mem_emp_${Date.now()}_1`,
      userId: ceo?.id,
      fullName: ceo?.name || (company.id === 'comp_foolad' ? 'مهندس جهانگیر بیات' : 'مهندس فرهاد رضایی'),
      committeeRole: 'employer_rep',
      departmentOrRep: ceo?.departmentNameFa || 'مدیریت کارخانه / نماینده کارفرما',
      attendanceStatus: 'present',
      signedDigitally: false
    },
    {
      id: `mem_wrk_${Date.now()}_2`,
      employeeId: workerRepEmp?.id,
      fullName: workerRepEmp
        ? `${workerRepEmp.firstName} ${workerRepEmp.lastName}`
        : 'مرتضی محمدی',
      committeeRole: 'workers_rep',
      departmentOrRep: workerRepEmp?.departmentName
        ? `نماینده کارگران (${workerRepEmp.departmentName})`
        : 'شورای اسلامی کار / نماینده کارگران',
      attendanceStatus: 'present',
      signedDigitally: false
    },
    {
      id: `mem_tec_${Date.now()}_3`,
      userId: supervisor?.id,
      fullName: supervisor?.name || (company.id === 'comp_foolad' ? 'مهندس رضا کریمی' : 'مهندس سیامک نوری'),
      committeeRole: 'technical_manager',
      departmentOrRep: supervisor?.departmentNameFa || 'مدیریت فنی و مهندسی',
      attendanceStatus: 'present',
      signedDigitally: false
    },
    {
      id: `mem_saf_${Date.now()}_4`,
      userId: hseMgr?.id,
      fullName: hseMgr?.name || company.hseManagerName || 'مهندس آرش شریفی',
      committeeRole: 'safety_officer',
      departmentOrRep: 'واحد ایمنی و حفاظت فنی (دبیر کمیته)',
      attendanceStatus: 'present',
      signedDigitally: false
    },
    {
      id: `mem_oh_${Date.now()}_5`,
      userId: ohEng?.id,
      fullName: ohEng?.name || (company.id === 'comp_foolad' ? 'مهندس سمیرا کاظمی' : 'دکتر مریم سجادی'),
      committeeRole: 'oh_officer',
      departmentOrRep: 'واحد بهداشت حرفه‌ای و ارگونومی',
      attendanceStatus: 'present',
      signedDigitally: false
    }
  ];

  return roster;
}

export function createSeedCommitteeMeetings(
  company: Company,
  employees: Employee[]
): CommitteeMeeting[] {
  const workshopInfo = buildWorkshopHeaderFromCompanyAndHR(company, employees);

  if (company.id === 'comp_petro') {
    return [
      {
        id: 'com_petro_1405_07',
        companyId: 'comp_petro',
        meetingNumber: '۱۴۰۵/۰۷',
        meetingDate: '1405/07/20',
        startTime: '09:00',
        endTime: '11:00',
        location: 'سالن جلسات مرکزی مدیریت HSE سایت الفین',
        workshopInfo,
        agendaItems: [
          {
            id: 'ag_p_1',
            orderIndex: 1,
            title: 'بازبینی سیستم پایش گاز H2S و بنزن در واحد الفین',
            description: 'ارزیابی نتایج اندازه‌گیری دتکتورهای ثابت و پرتابل پس از تعمیرات اساسی و تعیین برنامه کالیبراسیون دوره‌ای.',
            sourceType: 'hazard',
            priority: 'critical',
            relatedDocuments: 'آیین‌نامه حدود مجاز تماس شغلی OEL ۱۴۰۰',
            attachments: []
          },
          {
            id: 'ag_p_2',
            orderIndex: 2,
            title: 'بررسی انطباق مجوزهای کار گرم و فضای بسته پیمانکاران',
            description: 'تحلیل نواقص چک‌لیست‌های بازرسی مجوز کار در ماه مهر و الزام حضور مستمر Fire Watch.',
            sourceType: 'inspection',
            priority: 'high',
            relatedDocuments: 'دستورالعمل صدور مجوز کار گرم و فضای بسته',
            attachments: []
          }
        ],
        actionItems: [
          {
            id: 'act_p_1',
            resolutionCode: 'RES-1405-07-01',
            meetingId: 'com_petro_1405_07',
            meetingNumber: '۱۴۰۵/۰۷',
            meetingDate: '1405/07/20',
            category: 'completed',
            agendaTopicId: 'ag_p_2',
            topicTitle: 'تأمین سنسور یدکی گازسنج‌های چهارگانه',
            description: 'خرید و کالیبراسیون ۶ دستگاه سنسور جایگزین LEL/O2/CO/H2S برای واحد بهره‌برداری',
            executorUnitOrPerson: 'واحد تدارکات فنی و ابزار دقیق',
            followerUnitOrPerson: 'دکتر مریم سجادی',
            dueDate: '1405/07/30',
            followupStatus: 'completed',
            followupResult: 'تحویل انبار HSE و صدور گواهی کالیبراسیون معتبر انجام شد.',
            progressPercent: 100,
            executionEvidenceText: 'فاکتور تحویل شماره ۴۹۸۱۲ و گواهی کالیبراسیون آزمایشگاه مرجع پیوست پرونده است.',
            verificationResult: 'تست میدانی با گاز کالیبره انجام و صحت عملکرد هر ۶ دستگاه تأیید شد.',
            verifiedByName: 'دکتر مریم سجادی',
            verifiedAt: '1405/08/02',
            attachments: []
          },
          {
            id: 'act_p_2',
            resolutionCode: 'RES-1405-07-02',
            meetingId: 'com_petro_1405_07',
            meetingNumber: '۱۴۰۵/۰۷',
            meetingDate: '1405/07/20',
            category: 'new_resolution',
            agendaTopicId: 'ag_p_1',
            topicTitle: 'نصب سیستم تهویه موضعی جدید روی سکوی نمونه‌برداری مخزن B-204',
            description: 'طراحی و نصب هود مکنده ضدانفجار (Ex-Proof) به منظور کاهش مواجهه اپراتورها با بخارات آروماتیک به زیر ۰.۵ ppm.',
            executorUnitOrPerson: 'واحد مهندسی فرآیند و نت مکانیک',
            followerUnitOrPerson: 'واحد بهداشت حرفه‌ای',
            dueDate: '1405/09/15',
            followupStatus: 'in_progress',
            followupResult: 'نقشه اجرایی تأیید شده و سفارش الکتروموتور ضدانفجار در جریان است.',
            previousStatus: 'طراحی اولیه',
            progressPercent: 55,
            blockerOrObstacle: 'زمان تأمین فن ضدانفجار از تأمین‌کننده مجاز',
            attachments: []
          }
        ],
        members: [
          {
            id: 'mp_1',
            fullName: 'مهندس فرهاد رضایی',
            committeeRole: 'employer_rep',
            departmentOrRep: 'مدیریت مجتمع پتروشیمی',
            attendanceStatus: 'present',
            signedDigitally: true,
            signedAt: '1405/07/20 11:05',
            signedByUserName: 'مهندس فرهاد رضایی'
          },
          {
            id: 'mp_2',
            fullName: 'دکتر مریم سجادی',
            committeeRole: 'oh_officer',
            departmentOrRep: 'مدیریت HSE و بهداشت حرفه‌ای',
            attendanceStatus: 'present',
            signedDigitally: true,
            signedAt: '1405/07/20 11:08',
            signedByUserName: 'دکتر مریم سجادی'
          },
          {
            id: 'mp_3',
            fullName: 'مهندس سیامک نوری',
            committeeRole: 'technical_manager',
            departmentOrRep: 'مدیریت فنی و بهره‌برداری',
            attendanceStatus: 'present',
            signedDigitally: true,
            signedAt: '1405/07/20 11:10',
            signedByUserName: 'مهندس سیامک نوری'
          },
          {
            id: 'mp_4',
            fullName: 'علیرضا حیدری',
            committeeRole: 'workers_rep',
            departmentOrRep: 'نماینده کارگران واحد الفین',
            attendanceStatus: 'present',
            signedDigitally: true,
            signedAt: '1405/07/20 11:12',
            signedByUserName: 'علیرضا حیدری'
          }
        ],
        invitees: [],
        nextMeetingDate: '1405/08/20',
        generalNotes: 'گزارش پیشرفت تهویه مخزن B-204 در جلسه آبان‌ماه به‌صورت مستند ارائه گردد.',
        sessionAttachments: [],
        inspectorNames: 'مهندس بهنام شاکری (بازرس کار منطقه ویژه)',
        inspectionOrEvaluationResult: 'روند تشکیل منظم کمیته و پیگیری کالیبراسیون گازسنج‌ها مطلوب ارزیابی شد.',
        status: 'finalized',
        createdById: 'usr_hse_mgr',
        createdByName: 'دکتر مریم سجادی',
        createdAt: '1405/07/20',
        updatedAt: '1405/07/22',
        approvedByName: 'مهندس فرهاد رضایی',
        approvedAt: '1405/07/21',
        finalizedByName: 'دکتر مریم سجادی',
        finalizedAt: '1405/07/22',
        auditHistory: [
          {
            id: 'aud_p_1',
            timestamp: '1405/07/20 11:15',
            actorId: 'usr_hse_mgr',
            actorName: 'دکتر مریم سجادی',
            actorRole: 'hse_manager',
            actorRoleTitleFa: 'مدیر HSE',
            actionType: 'created',
            summary: 'ایجاد صورت‌جلسه شماره ۱۴۰۵/۰۷ کمیته حفاظت فنی و بهداشت کار'
          },
          {
            id: 'aud_p_2',
            timestamp: '1405/07/22 09:30',
            actorId: 'usr_hse_mgr',
            actorName: 'دکتر مریم سجادی',
            actorRole: 'hse_manager',
            actorRoleTitleFa: 'مدیر HSE',
            actionType: 'status_changed',
            summary: 'ثبت نهایی صورت‌جلسه پس از تأیید کارفرما و امضای اعضای حاضر'
          }
        ]
      }
    ];
  }

  // Default rich seeds for comp_foolad (Alborz Steel & Rolling Complex)
  return [
    {
      id: 'com_foolad_1405_07',
      companyId: 'comp_foolad',
      meetingNumber: '۱۴۰۵/۰۷',
      meetingDate: '1405/07/15',
      startTime: '09:30',
      endTime: '11:30',
      location: 'سالن کنفرانس ساختمان اداری مجتمع فولاد البرز',
      workshopInfo,
      agendaItems: [
        {
          id: 'ag_f7_1',
          orderIndex: 1,
          title: 'ارزیابی تراز صدای بالای حد مجاز در سالن کوره قوس الکتریکی و نورد گرم',
          description: 'بررسی نتایج پایش عوامل زیان‌آور فیزیکی (تراز معادل صوت ۹۳ دسی‌بل) و بررسی طرح ساخت کابین آکوستیک اپراتورها.',
          sourceType: 'hazard',
          priority: 'critical',
          relatedDocuments: 'گزارش پایش بهداشت حرفه‌ای سال ۱۴۰۵ - سالن ذوب و نورد',
          attachments: []
        },
        {
          id: 'ag_f7_2',
          orderIndex: 2,
          title: 'بازنگری کالیبراسیون تجهیزات سنجش گاز و تجهیزات ایمنی کار در ارتفاع',
          description: 'بررسی وضعیت تاریخ اعتبار کالیبراسیون دتکتورهای چهارگانه گاز و بازرسی کمربندهای تمام‌تنه (Full Body Harness).',
          sourceType: 'inspection',
          priority: 'high',
          relatedDocuments: 'چک‌لیست بازرسی ادواری تجهیزات ایمنی',
          attachments: []
        },
        {
          id: 'ag_f7_3',
          orderIndex: 3,
          title: 'بررسی وضعیت معاینات دوره‌ای طب کار و پرونده مشاغل سخت و زیان‌آور',
          description: 'گزارش پزشک طب کار درباره کارگران دارای محدودیت شنوایی و برنامه حذف عوامل زیان‌آور.',
          sourceType: 'legal',
          priority: 'high',
          relatedDocuments: 'ماده ۹۲ و ۹۳ قانون کار و آیین‌نامه کمیته حفاظت فنی',
          attachments: []
        }
      ],
      actionItems: [
        {
          id: 'act_f7_1',
          resolutionCode: 'RES-1405-07-01',
          meetingId: 'com_foolad_1405_07',
          meetingNumber: '۱۴۰۵/۰۷',
          meetingDate: '1405/07/15',
          category: 'completed',
          agendaTopicId: 'ag_f7_2',
          topicTitle: 'تأمین و توزیع ایرماف تراز بالای NRR 30dB برای سالن کوره',
          description: 'خرید و تحویل ۸۵ عدد گوشی صداگیر استاندارد ANSI S3.19 به اپراتورهای کوره قوس و ثبت در کاردکس PPE.',
          executorUnitOrPerson: 'واحد انبار و تدارکات ایمنی',
          followerUnitOrPerson: 'مهندس سمیرا کاظمی',
          dueDate: '1405/07/25',
          followupStatus: 'completed',
          followupResult: 'تحویل کامل انجام و امضای دریافت در کاردکس PPE پرسنل ثبت گردید.',
          progressPercent: 100,
          executionEvidenceText: 'رسید تحویل شماره ۱۱۸۴ و فهرست امضاهای دریافت پرسنل سالن ذوب.',
          verificationResult: 'بازرسی سرزده در شیفت‌های صبح و شب انجام و استفاده صحیح توسط ۱۰۰٪ اپراتورها تأیید شد.',
          verifiedByName: 'مهندس سمیرا کاظمی',
          verifiedAt: '1405/07/28',
          attachments: []
        },
        {
          id: 'act_f7_2',
          resolutionCode: 'RES-1405-07-02',
          meetingId: 'com_foolad_1405_07',
          meetingNumber: '۱۴۰۵/۰۷',
          meetingDate: '1405/07/15',
          category: 'new_resolution',
          agendaTopicId: 'ag_f7_1',
          topicTitle: 'ساخت و نصب کابین آکوستیک عایق صدا در سکوی فرمان کوره قوس',
          description: 'طراحی و اجرای کابین کنترل آکوستیک با پشم سنگ فشرده و شیشه دوجداره لمینت جهت کاهش مواجهه صوتی اپراتور به زیر ۸۰ دسی‌بل.',
          executorUnitOrPerson: 'واحد تعمیرات و نگهداری (نت) و مهندسی کارخانه',
          followerUnitOrPerson: 'مهندس آرش شریفی',
          dueDate: '1405/08/25',
          followupStatus: 'in_progress',
          followupResult: 'اسکلت فلزی ساخته شده و عایق‌کاری صوتی در مرحله اجرا است.',
          previousStatus: 'تأیید طرح فنی',
          progressPercent: 65,
          blockerOrObstacle: 'تأخیر ۵ روزه در تحویل شیشه دوجداره مقاوم به حرارت',
          linkedRecord: {
            recordType: 'capa',
            recordId: 'capa_115',
            recordCode: 'CAPA-1405-24',
            recordTitle: 'ساخت و نصب کابین آکوستیک عایق صدا در سکوی فرمان کوره قوس (مصوبه کمیته)',
            moduleKey: 'mod-capa'
          },
          attachments: []
        },
        {
          id: 'act_f7_3',
          resolutionCode: 'RES-1405-07-03',
          meetingId: 'com_foolad_1405_07',
          meetingNumber: '۱۴۰۵/۰۷',
          meetingDate: '1405/07/15',
          category: 'new_resolution',
          agendaTopicId: 'ag_f7_2',
          topicTitle: 'تمدید گواهی کالیبراسیون سنسورهای گازسنجی پرتابل با آزمایشگاه مرجع',
          description: 'ارسال تمامی دستگاه‌های گازسنج ۴ گانه واحد HSE به آزمایشگاه همکار استاندارد و الصاق برچسب اعتبار.',
          executorUnitOrPerson: 'واحد ابزار دقیق و ایمنی',
          followerUnitOrPerson: 'مهندس آرش شریفی',
          dueDate: '1405/08/10',
          followupStatus: 'completed',
          followupResult: 'کالیبراسیون انجام و گواهی‌های معتبر دریافت شد.',
          progressPercent: 100,
          executionEvidenceText: 'گواهی کالیبراسیون شماره CAL-1405-904 صادرشده از آزمایشگاه همکار استاندارد.',
          verificationResult: 'کنترل سریال دستگاه‌ها و برچسب تاریخ اعتبار انجام و تأیید گردید.',
          verifiedByName: 'مهندس آرش شریفی',
          verifiedAt: '1405/08/09',
          attachments: []
        }
      ],
      members: [
        {
          id: 'mf7_1',
          userId: 'usr_ceo',
          fullName: 'مهندس جهانگیر بیات',
          committeeRole: 'employer_rep',
          departmentOrRep: 'مدیریت عامل / نماینده کارفرما',
          attendanceStatus: 'present',
          signedDigitally: true,
          signedAt: '1405/07/15 11:35',
          signedByUserName: 'مهندس جهانگیر بیات'
        },
        {
          id: 'mf7_2',
          fullName: 'مرتضی محمدی',
          committeeRole: 'workers_rep',
          departmentOrRep: 'نماینده شورای اسلامی کار / کارگران',
          attendanceStatus: 'present',
          signedDigitally: true,
          signedAt: '1405/07/15 11:36',
          signedByUserName: 'مرتضی محمدی'
        },
        {
          id: 'mf7_3',
          fullName: 'مهندس رضا کریمی',
          committeeRole: 'technical_manager',
          departmentOrRep: 'مدیریت فنی و تعمیرات (نت)',
          attendanceStatus: 'present',
          signedDigitally: true,
          signedAt: '1405/07/15 11:38',
          signedByUserName: 'مهندس رضا کریمی'
        },
        {
          id: 'mf7_4',
          userId: 'usr_hse_mgr',
          fullName: 'مهندس آرش شریفی',
          committeeRole: 'safety_officer',
          departmentOrRep: 'مسئول حفاظت فنی (دبیر کمیته)',
          attendanceStatus: 'present',
          signedDigitally: true,
          signedAt: '1405/07/15 11:40',
          signedByUserName: 'مهندس آرش شریفی'
        },
        {
          id: 'mf7_5',
          userId: 'usr_oh_eng',
          fullName: 'مهندس سمیرا کاظمی',
          committeeRole: 'oh_officer',
          departmentOrRep: 'مسئول بهداشت حرفه‌ای',
          attendanceStatus: 'present',
          signedDigitally: true,
          signedAt: '1405/07/15 11:42',
          signedByUserName: 'مهندس سمیرا کاظمی'
        }
      ],
      invitees: [
        {
          id: 'inv_f7_1',
          fullName: 'دکتر احسان باقری',
          titleOrSpecialty: 'پزشک متخصص طب کار',
          unitOrOrganization: 'مرکز طب کار و بهداری صنعتی مجتمع',
          invitationReason: 'ارائه گزارش تحلیلی ادیومتری و معاینات دوره‌ای کارگران سالن ذوب',
          attendanceStatus: 'present',
          signedDigitally: true,
          signedAt: '1405/07/15 11:32'
        }
      ],
      nextMeetingDate: '1405/08/18',
      generalNotes: 'صورت‌جلسه پس از امضای کلیه اعضا جهت ارسال به اداره تعاون، کار و رفاه اجتماعی و مرکز بهداشت شهرستان بایگانی گردید.',
      sessionAttachments: [],
      inspectorNames: 'مهندس مسعود رحیمی (بازرس اداره کار قزوین)',
      inspectionOrEvaluationResult: 'تشکیل منظم کمیته تأیید شد؛ تکمیل کابین آکوستیک تا پایان آبان به‌عنوان تکلیف اصلی در بازدید بعدی کنترل خواهد شد.',
      status: 'finalized',
      createdById: 'usr_hse_mgr',
      createdByName: 'مهندس آرش شریفی',
      createdAt: '1405/07/15',
      updatedAt: '1405/07/16',
      approvedByName: 'مهندس جهانگیر بیات',
      approvedAt: '1405/07/16',
      finalizedByName: 'مهندس آرش شریفی',
      finalizedAt: '1405/07/16',
      auditHistory: [
        {
          id: 'aud_f7_1',
          timestamp: '1405/07/15 11:45',
          actorId: 'usr_hse_mgr',
          actorName: 'مهندس آرش شریفی',
          actorRole: 'hse_manager',
          actorRoleTitleFa: 'مدیر HSE',
          actionType: 'created',
          summary: 'ثبت صورت‌جلسه شماره ۱۴۰۵/۰۷ کمیته حفاظت فنی و بهداشت کار'
        },
        {
          id: 'aud_f7_2',
          timestamp: '1405/07/16 09:10',
          actorId: 'usr_ceo',
          actorName: 'مهندس جهانگیر بیات',
          actorRole: 'ceo',
          actorRoleTitleFa: 'مدیرعامل',
          actionType: 'status_changed',
          summary: 'تأیید رسمی صورت‌جلسه شماره ۱۴۰۵/۰۷ توسط نماینده کارفرما'
        },
        {
          id: 'aud_f7_3',
          timestamp: '1405/07/16 10:00',
          actorId: 'usr_hse_mgr',
          actorName: 'مهندس آرش شریفی',
          actorRole: 'hse_manager',
          actorRoleTitleFa: 'مدیر HSE',
          actionType: 'status_changed',
          summary: 'ثبت نهایی صورت‌جلسه و ابلاغ مصوبات به واحدهای مجری'
        }
      ]
    },
    {
      id: 'com_foolad_1405_08',
      companyId: 'comp_foolad',
      meetingNumber: '۱۴۰۵/۰۸',
      meetingDate: '1405/08/18',
      startTime: '09:00',
      endTime: '11:15',
      location: 'سالن کنفرانس ساختمان اداری مجتمع فولاد البرز',
      workshopInfo,
      agendaItems: [
        {
          id: 'ag_f8_1',
          orderIndex: 1,
          title: 'پیگیری پیشرفت نصب کابین آکوستیک سالن کوره قوس (مصوبه جلسه ۱۴۰۵/۰۷)',
          description: 'گزارش پیشرفت فیزیکی ۶۵ درصدی و رفع مانع تأمین شیشه دوجداره مقاوم به حرارت.',
          sourceType: 'previous_meeting',
          priority: 'critical',
          relatedDocuments: 'صورت‌جلسه شماره ۱۴۰۵/۰۷ — مصوبه RES-1405-07-02',
          attachments: []
        },
        {
          id: 'ag_f8_2',
          orderIndex: 2,
          title: 'تشدید نظارت بر مجوزهای کار در ارتفاع و الزام لنگرگاه‌های استاندارد',
          description: 'بررسی نتایج ممیزی داخلی مجوزهای کار در ارتفاع و نیاز به بازرسی دوره‌ای خط زندگی (Life Line) سالن نورد.',
          sourceType: 'capa',
          priority: 'high',
          relatedDocuments: 'دستورالعمل جدید کار در ارتفاع INS-HSE-1405-02',
          attachments: []
        },
        {
          id: 'ag_f8_3',
          orderIndex: 3,
          title: 'برنامه‌ریزی مانور اطفای حریق پست برق ۲۰ کیلوولت و آموزش تیم واکنش اضطراری',
          description: 'تعیین زمان‌بندی مانور فصلی و تأمین خاموش‌کننده‌های CO2 جایگزین.',
          sourceType: 'risk',
          priority: 'medium',
          relatedDocuments: 'سناریوی اضطراری شماره ۱ (حریق ترانسفورماتور)',
          attachments: []
        }
      ],
      actionItems: [
        {
          id: 'act_f8_1',
          resolutionCode: 'RES-1405-08-01',
          meetingId: 'com_foolad_1405_08',
          meetingNumber: '۱۴۰۵/۰۸',
          meetingDate: '1405/08/18',
          category: 'completed',
          agendaTopicId: 'ag_f8_2',
          topicTitle: 'اتمام کالیبراسیون سنسورهای گازسنجی پرتابل',
          description: 'تحویل کلیه دستگاه‌های گازسنج کالیبره‌شده به ایستگاه‌های صدور مجوز کار.',
          executorUnitOrPerson: 'واحد ابزار دقیق و ایمنی',
          followerUnitOrPerson: 'مهندس آرش شریفی',
          dueDate: '1405/08/10',
          followupStatus: 'completed',
          followupResult: 'کلیه ۵ دستگاه کالیبره و آماده بهره‌برداری شدند.',
          progressPercent: 100,
          executionEvidenceText: 'گزارش کالیبراسیون و برچسب اعتبار ۶ ماهه ثبت شد.',
          verificationResult: 'انطباق کامل با آیین‌نامه مجوز کار تأیید شد.',
          verifiedByName: 'مهندس آرش شریفی',
          verifiedAt: '1405/08/18',
          attachments: []
        },
        {
          id: 'act_f8_2',
          resolutionCode: 'RES-1405-08-02',
          meetingId: 'com_foolad_1405_08',
          meetingNumber: '۱۴۰۵/۰۸',
          meetingDate: '1405/08/18',
          category: 'in_progress',
          agendaTopicId: 'ag_f8_1',
          topicTitle: 'تکمیل و بهره‌برداری از کابین آکوستیک سکوی فرمان کوره قوس',
          description: 'نصب شیشه دوجداره لمینت، درب عایق صدا و اندازه‌گیری تراز صوتی پس از نصب جهت راستی‌آزمایی.',
          executorUnitOrPerson: 'مهندس رضا کریمی (واحد نت و مهندسی)',
          followerUnitOrPerson: 'مهندس سمیرا کاظمی',
          dueDate: '1405/09/05',
          followupStatus: 'in_progress',
          followupResult: 'شیشه‌های سفارش‌داده‌شده تحویل کارخانه شد؛ عملیات نصب در شیفت تعمیراتی جمعه انجام می‌شود.',
          previousStatus: 'اسکلت و عایق‌کاری (۶۵٪)',
          progressPercent: 75,
          blockerOrObstacle: 'نیاز به توقف برنامه‌ریزی‌شده ۴ ساعته کوره برای نصب ایمن',
          carriedOverFromMeetingId: 'com_foolad_1405_07',
          carriedOverFromResolutionCode: 'RES-1405-07-02',
          attachments: []
        },
        {
          id: 'act_f8_3',
          resolutionCode: 'RES-1405-08-03',
          meetingId: 'com_foolad_1405_08',
          meetingNumber: '۱۴۰۵/۰۸',
          meetingDate: '1405/08/18',
          category: 'new_resolution',
          agendaTopicId: 'ag_f8_2',
          topicTitle: 'تست کشش و صدور گواهی سلامت نقاط لنگرگاه (Anchor Points) سالن نورد',
          description: 'بازرسی فنی و تست بار ۲۲ کیلونیوتن روی تمامی لنگرگاه‌ها و خطوط زندگی افقی سالن نورد توسط شرکت بازرسی معتبر.',
          executorUnitOrPerson: 'واحد ایمنی فنی و مهندسی سازه',
          followerUnitOrPerson: 'مهندس آرش شریفی',
          dueDate: '1405/09/15',
          followupStatus: 'new',
          followupResult: 'استعلام قیمت از دو شرکت بازرسی دارای صلاحیت ارسال شد.',
          progressPercent: 15,
          linkedRecord: {
            recordType: 'capa',
            recordId: 'capa_116',
            recordCode: 'CAPA-1405-25',
            recordTitle: 'تست کشش ۲۲ کیلونیوتن و صدور گواهی سلامت نقاط لنگرگاه سالن نورد',
            moduleKey: 'mod-capa'
          },
          attachments: []
        },
        {
          id: 'act_f8_4',
          resolutionCode: 'RES-1405-08-04',
          meetingId: 'com_foolad_1405_08',
          meetingNumber: '۱۴۰۵/۰۸',
          meetingDate: '1405/08/18',
          category: 'new_resolution',
          agendaTopicId: 'ag_f8_3',
          topicTitle: 'برگزاری مانور عملیاتی اطفای حریق پست برق ۲۰ کیلوولت',
          description: 'اجرای مانور مشترک تیم اطفای حریق، واحد برق و بهداری صنعتی با ارزیابی زمان واکنش زیر ۳ دقیقه.',
          executorUnitOrPerson: 'واحد ایمنی و آتش‌نشانی صنعتی',
          followerUnitOrPerson: 'مهندس آرش شریفی',
          dueDate: '1405/09/20',
          followupStatus: 'new',
          followupResult: 'سناریو ابلاغ شده و هماهنگی با سرپرست برق در حال انجام است.',
          progressPercent: 10,
          attachments: []
        }
      ],
      members: [
        {
          id: 'mf8_1',
          userId: 'usr_ceo',
          fullName: 'مهندس جهانگیر بیات',
          committeeRole: 'employer_rep',
          departmentOrRep: 'مدیریت عامل / نماینده کارفرما',
          attendanceStatus: 'present',
          signedDigitally: true,
          signedAt: '1405/08/18 11:20',
          signedByUserName: 'مهندس جهانگیر بیات'
        },
        {
          id: 'mf8_2',
          fullName: 'مرتضی محمدی',
          committeeRole: 'workers_rep',
          departmentOrRep: 'نماینده شورای اسلامی کار / کارگران',
          attendanceStatus: 'present',
          signedDigitally: true,
          signedAt: '1405/08/18 11:22',
          signedByUserName: 'مرتضی محمدی'
        },
        {
          id: 'mf8_3',
          fullName: 'مهندس رضا کریمی',
          committeeRole: 'technical_manager',
          departmentOrRep: 'مدیریت فنی و تعمیرات (نت)',
          attendanceStatus: 'present',
          signedDigitally: false
        },
        {
          id: 'mf8_4',
          userId: 'usr_hse_mgr',
          fullName: 'مهندس آرش شریفی',
          committeeRole: 'safety_officer',
          departmentOrRep: 'مسئول حفاظت فنی (دبیر کمیته)',
          attendanceStatus: 'present',
          signedDigitally: true,
          signedAt: '1405/08/18 11:18',
          signedByUserName: 'مهندس آرش شریفی'
        },
        {
          id: 'mf8_5',
          userId: 'usr_oh_eng',
          fullName: 'مهندس سمیرا کاظمی',
          committeeRole: 'oh_officer',
          departmentOrRep: 'مسئول بهداشت حرفه‌ای',
          attendanceStatus: 'present',
          signedDigitally: true,
          signedAt: '1405/08/18 11:21',
          signedByUserName: 'مهندس سمیرا کاظمی'
        }
      ],
      invitees: [
        {
          id: 'inv_f8_1',
          fullName: 'مهندس سعید جعفری',
          titleOrSpecialty: 'سرپرست برق صنعتی و پست فشار متوسط',
          unitOrOrganization: 'واحد برق و اتوماسیون',
          invitationReason: 'هماهنگی فنی مانور اطفای حریق پست برق ۲۰ کیلوولت و ایزولاسیون LOTO',
          attendanceStatus: 'present',
          signedDigitally: true,
          signedAt: '1405/08/18 11:19'
        }
      ],
      nextMeetingDate: '1405/09/18',
      generalNotes: 'در جلسه آذرماه، نتایج پایش صوتی پس از نصب کابین آکوستیک و گزارش مانور پست برق بررسی خواهد شد.',
      sessionAttachments: [],
      inspectorNames: 'مهندس سمیرا کاظمی (کارشناس ارشد بهداشت حرفه‌ای)',
      inspectionOrEvaluationResult: 'جلسه با حضور کامل ۵ عضو رسمی و ۱ مدعو تخصصی تشکیل شد و آماده تأیید نهایی است.',
      status: 'ready_for_approval',
      createdById: 'usr_hse_mgr',
      createdByName: 'مهندس آرش شریفی',
      createdAt: '1405/08/18',
      updatedAt: '1405/08/18',
      auditHistory: [
        {
          id: 'aud_f8_1',
          timestamp: '1405/08/18 11:25',
          actorId: 'usr_hse_mgr',
          actorName: 'مهندس آرش شریفی',
          actorRole: 'hse_manager',
          actorRoleTitleFa: 'مدیر HSE',
          actionType: 'created',
          summary: 'تشکیل پیش‌نویس صورت‌جلسه شماره ۱۴۰۵/۰۸ و انتقال خودکار مصوبه باز کابین آکوستیک از جلسه قبل'
        },
        {
          id: 'aud_f8_2',
          timestamp: '1405/08/18 11:40',
          actorId: 'usr_hse_mgr',
          actorName: 'مهندس آرش شریفی',
          actorRole: 'hse_manager',
          actorRoleTitleFa: 'مدیر HSE',
          actionType: 'status_changed',
          summary: 'ارسال صورت‌جلسه به وضعیت «آماده تأیید»'
        }
      ]
    }
  ];
}
