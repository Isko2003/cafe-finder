import { Component } from '@angular/core';

@Component({
  selector: 'app-contact',
  standalone: true,
  templateUrl: './contact.html',
})
export class Contact {
  protected readonly issuesUrl = 'https://github.com/Isko2003/cafe-finder/issues';
}
