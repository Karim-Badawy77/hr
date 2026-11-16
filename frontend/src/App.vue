<script setup>
import { onMounted, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { logout } from "./api/auth.js";

const router = useRouter();
const leaving = ref(false);
const logoutError = ref("");
async function signOut() {
    leaving.value = true;
    logoutError.value = "";
    try {
        await logout();
        await router.replace("/login");
    } catch {
        logoutError.value = "تعذر تسجيل الخروج. حاول مرة أخرى.";
    } finally {
        leaving.value = false;
    }
}

const millBaseName = import.meta.env.VITE_MILL_BASE_NAME || "الوحدة";
const hrName = import.meta.env.VITE_HR_NAME || "الموارد البشرية";
const sidebarVisible = ref(
    localStorage.getItem("hr-sidebar-hidden") !== "true",
);
const darkMode = ref(localStorage.getItem("hr-theme") === "dark");
function toggleSidebar() {
    sidebarVisible.value = !sidebarVisible.value;
}
function toggleTheme() {
    darkMode.value = !darkMode.value;
}
watch(sidebarVisible, (value) =>
    localStorage.setItem("hr-sidebar-hidden", String(!value)),
);
watch(darkMode, (value) => {
    localStorage.setItem("hr-theme", value ? "dark" : "light");
    document.documentElement.dataset.theme = value ? "dark" : "light";
});
onMounted(() => {
    document.documentElement.dataset.theme = darkMode.value ? "dark" : "light";
});
</script>

<template>
    <RouterView v-if="$route.path === '/login'" />
    <div v-else-if="$route.matched.length" class="app-shell" :class="{ 'sidebar-hidden': !sidebarVisible }">
        <aside class="sidebar">
            <RouterLink to="/" class="brand" aria-label="الصفحة الرئيسية">
                <div class="brand-mark"><span>HR</span></div>
                <div>
                    <strong>سِجل</strong><small>إدارة الموارد البشرية</small>
                </div>
            </RouterLink>
            <div class="side-caption">إدارة السجلات</div>
            <nav>
                <RouterLink
                    to="/employees"
                    class="nav-item"
                    exact-active-class="nav-item-active"
                    >دليل الموظفين</RouterLink
                >
                <RouterLink
                    to="/employees/activity"
                    class="nav-item"
                    active-class="nav-item-active"
                    >نشاط الموظفين</RouterLink
                >
                <RouterLink
                    to="/groups"
                    class="nav-item"
                    active-class="nav-item-active"
                    :class="{
                        'nav-item-active': $route.path.startsWith('/groups/'),
                    }"
                    >المجموعات</RouterLink
                >
                <RouterLink
                    to="/employees/new"
                    class="nav-item"
                    active-class="nav-item-active"
                >
                    <span class="nav-icon" aria-hidden="true">＋</span
                    ><span>تسجيل موظف جديد</span>
                </RouterLink>
            </nav>
            <div class="sidebar-note">
                <span class="note-dot"></span>
                <span
                    >بيانات {{ millBaseName }} محفوظة<br /><small
                        >Human Resourses System v1.0</small
                    ></span
                >
            </div>
            <div class="side-bottom">
                <span class="tiny-seal">و</span
                ><span>وحدة الموارد البشرية</span>
            </div>
        </aside>
        <main class="main-area">
            <header class="topbar">
                <div class="topbar-start">
                    <button
                        class="toolbar-button sidebar-toggle"
                        type="button"
                        :aria-label="
                            sidebarVisible
                                ? 'إخفاء القائمة الجانبية'
                                : 'إظهار القائمة الجانبية'
                        "
                        :aria-expanded="sidebarVisible"
                        @click="toggleSidebar"
                    >
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M4 6h16M4 12h16M4 18h16" />
                        </svg>
                    </button>
                    <div class="crumb">
                        <span>{{ millBaseName }}</span
                        ><b>/</b><strong>{{ hrName }}</strong>
                    </div>
                </div>
                <div class="topbar-right">
                    <span class="status-pill"><i></i>النظام يعمل</span>
                    <button
                        class="toolbar-button theme-toggle"
                        type="button"
                        :aria-label="
                            darkMode
                                ? 'تفعيل الوضع الفاتح'
                                : 'تفعيل الوضع الداكن'
                        "
                        :aria-pressed="darkMode"
                        @click="toggleTheme"
                    >
                        <svg
                            v-if="!darkMode"
                            viewBox="0 0 24 24"
                            aria-hidden="true"
                        >
                            <path
                                d="M20.2 15.4A8.5 8.5 0 0 1 8.6 3.8 8.6 8.6 0 1 0 20.2 15.4Z"
                            />
                        </svg>
                        <svg v-else viewBox="0 0 24 24" aria-hidden="true">
                            <circle cx="12" cy="12" r="4" />
                            <path
                                d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"
                            />
                        </svg>
                    </button>
                    <button class="button secondary sign-out" type="button" :disabled="leaving" @click="signOut">تسجيل الخروج</button>
                </div>
            </header>
            <p v-if="logoutError" class="alert error" role="alert">{{ logoutError }}</p>
            <div class="page-content">
                <RouterView />
                <footer class="site-footer">
                    <span
                        >Developed by
                        <a
                            href="https://wa.me/201025175196"
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="تواصل عبر واتساب مع K.Badawy"
                            >K.Badawy</a
                        >
                    </span>
                </footer>
            </div>
        </main>
    </div>
</template>
