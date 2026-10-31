<template>
  <div class="app-shell">
    <aside class="sidebar">
      <div class="brand">
        <div class="brand-mark"><span>س</span></div>
        <div><strong>سِجل</strong><small>إدارة الموارد البشرية</small></div>
      </div>
      <div class="side-caption">القائمة الرئيسية</div>
      <nav>
        <RouterLink to="/employees/new" class="nav-item">
          <span class="nav-icon">＋</span><span>إضافة موظف</span>
        </RouterLink>
      </nav>
      <div class="sidebar-note">
        <span class="note-dot"></span>
        <span>نظام إدارة بيانات الأفراد<br><small>البيئة الداخلية · الإصدار ١.٠</small></span>
      </div>
      <div class="side-bottom"><span class="tiny-seal">و</span><span>وحدة الموارد البشرية</span></div>
    </aside>
    <main class="main-area">
      <header class="topbar">
        <div class="crumb"><span>الرئيسية</span><b>/</b><strong>سجلات الأفراد</strong></div>
        <div class="topbar-right"><span class="status-pill"><i></i>النظام يعمل</span><span class="avatar">م</span></div>
      </header>
      <div class="page-content">
        <RouterView />
        <footer class="site-footer">
          <span>Developed by <a href="https://wa.me/201025175196" target="_blank" rel="noopener noreferrer" aria-label="تواصل عبر واتساب مع K.Badawy">K.Badawy</a></span>
        </footer>
      </div>
    </main>
  </div>
</template>
