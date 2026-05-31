// index.js

import Vue from 'vue'
import VueRouter from 'vue-router'
import loginDemo from "@/views/login/loginDemo.vue";
import userDemo from "@/views/user/userDemo.vue";
import coachDemo from '@/views/coach/coachDemo.vue';
import submission_materials from "@/views/user/submission_materials.vue"
import adminDemo from "@/views/admin/adminDemo.vue";
import LearningProgress from '@/views/admin/LearningProgress.vue';
import ExamScores from '@/views/admin/ExamScores.vue';
import student_Instructor from '@/views/user/student_Instructor.vue';
import instructorList from '@/views/admin/instructorList.vue';
import userManage from "@/views/coach/userManage.vue";
import profilePage  from "@/views/coach/profilePage.vue";
import studyPage from "@/views/user/studyPage.vue"
import registrationsPage from "@/views/user/registrationsPage.vue"
import userManageAll from "@/views/admin/userManageAll.vue";
import registrationsDeal from '@/views/admin/registrationsDeal.vue';    
import materialsDeal from '@/views/admin/materialsDeal.vue';
import examPage from "@/views/user/examPage.vue";
import userGet from '@/views/coach/userGet.vue';
import questionPage from "@/views/user/questionPage.vue";
import homeDemo from '@/views/login/homeDemo.vue';
import homePage from '@/views/login/homePage.vue';
import myCoach from "@/views/user/myCoach.vue";
Vue.use(VueRouter)

const routes = [
  // {
  //   path: '/',
  //   name: 'loginDemo',
  //   component: loginDemo,
  // },
  {
    path: '/',
    name: 'homeDemo',
    component: homeDemo,
    redirect: '/homePage',
    children: [
      {
        path: 'loginDemo',
        name: 'loginDemo',
        component: loginDemo,
      },
      {
        path: 'homePage',
        name: 'homePage',
        component: homePage,
      },
    ]
  },  
  {
    path: '/userDemo',
    name: 'userDemo',
    component: userDemo,
    redirect: '/userDemo/registrationsPage',
    children: [
      {
        path: 'registrationsPage',
        name: 'registrationsPage',
        component: registrationsPage,
      },
      {
        path: 'submission_materials',
        name: 'submission_materials',
        component: submission_materials
      },
      {
        path: 'student_Instructor',
        name: 'student_Instructor',
        component: student_Instructor,
      },
      {
        path: 'studyPage',
        name: 'studyPage',
        component: studyPage,
      },
      {
        path: 'examPage',
        name: 'examPage',
        component: examPage,
      },
      {
        path: 'questionPage',
        name: 'questionPage',
        component: questionPage
      },
      {
        path: 'myCoach',
        name: 'myCoach',
        component: myCoach
      },
    ]
  },
  {
    path: '/coachDemo',
    name: 'coachDemo',
    component: coachDemo,
    redirect: '/coachDemo/userManage',
    children: [
      {
        path: 'userManage',
        name: 'userManage',
        component: userManage,
      },
      {
        path: 'profilePage',
        name: 'profilePage',
        component: profilePage,
      },
      {
        path: 'userGet',
        name: 'userGet',
        component: userGet,
      },
    ]
  },
  {
    path: '/adminDemo',
    name: 'adminDemo',
    component: adminDemo,
    redirect: '/adminDemo/LearningProgress',
    children: [
      {
        path: 'LearningProgress',
        name: 'LearningProgress',
        component: LearningProgress,
      },
      {
        path: 'ExamScores',
        name: 'ExamScores',
        component: ExamScores,
      },
      {
        path: 'instructorList',
        name: 'instructorList',
        component: instructorList,
      },
      {
        path: 'userManageAll',
        name: 'userManageAll',
        component: userManageAll,
      },
      {
        path: 'registrationsDeal',
        name: 'registrationsDeal',
        component: registrationsDeal,
      },
      {
        path: 'materialsDeal',
        name: 'materialsDeal',
        component: materialsDeal,
      },            
    ]
  },
]

const router = new VueRouter({
  routes
})
// 前置路由守卫
// router.beforeEach((to, from, next) => {
//   // 如果当前路由是登录页面，直接放行
//   if (to.name === 'loginDemo') {
//     next();
//     return;
//   }

//   const roleId = localStorage.getItem('roleId').replace(/"/g, '') || 5;
//   // 根据不同的 roleId 控制访问权限
//   if (roleId === '0') {
//     if (to.path.startsWith('/userDemo')) {
//       next();
//     } else {
//       next({ name: 'loginDemo' });
//     }
//   } else if (roleId === '1') {
//     if (to.path.startsWith('/coachDemo')) {
//       next();
//     } else {
//       next({ name: 'loginDemo' });
//     }
//   } else if (roleId === '2') {
//     if (to.path.startsWith('/adminDemo')) {
//       next();
//     } else {
//       next({ name: 'loginDemo' });
//     }
//   } else {
//     // roleId 不存在时也跳转到登录页面
//     next({ name: 'loginDemo' });
//   }
// });
// 导出路由实例
export default router
