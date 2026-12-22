import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiService } from '../../../services/api.service';

interface UsageResponse {
  bank: { title: string };
  summary: { total: number; active: number; inactive: number };
  tests: Array<{ _id: string; title: string; testCode?: string; isActive: boolean; isPublic: boolean; createdAt: string; createdBy: string; questionCount: number }>;
  pagination: { page: number; totalPages: number; total: number };
}

@Component({
  selector: 'app-bank-usage',
  templateUrl: './bank-usage.component.html',
  styleUrls: ['./bank-usage.component.scss']
})
export class BankUsageComponent implements OnInit {
  data: UsageResponse | null = null;
  loading = false;
  error = '';
  search = '';
  status = 'all';
  sortOrder = 'desc';
  page = 1;
  private requestNumber = 0;
  private id = '';
  constructor(private route: ActivatedRoute, private api: ApiService) {}
  ngOnInit(): void { this.id = this.route.snapshot.paramMap.get('id') || ''; this.load(); }
  load(reset = false): void {
    if (reset) this.page = 1;
    const request = ++this.requestNumber;
    this.loading = true; this.error = '';
    this.api.get<UsageResponse>(`/testbanks/${this.id}/usage`, { search: this.search, status: this.status, sortOrder: this.sortOrder, page: this.page, limit: 10 }).subscribe({
      next: result => { if (request === this.requestNumber) { this.data = result; this.loading = false; } },
      error: () => { if (request === this.requestNumber) { this.loading = false; this.error = 'دریافت اطلاعات ممکن نشد. دوباره تلاش کنید.'; } }
    });
  }
  formatDate(value: string): string {
    const date = new Date(value);
    return isNaN(date.getTime()) ? '—' : date.toLocaleDateString('fa-IR');
  }
  changePage(offset: number): void { this.page += offset; this.load(); }
}
