import { Component, OnInit } from '@angular/core';

import { CommonModule } from '@angular/common';

import { RouterModule } from '@angular/router';

import { BlogService } from '../blog.service';

import { BlogPost } from '../blog.model';

@Component({

  selector: 'app-blog-list',

  standalone: true,

  imports: [CommonModule, RouterModule],

  templateUrl: './blog-list.component.html',

  styleUrls: ['./blog-list.component.css']

})

export class BlogListComponent implements OnInit {

  blogs: BlogPost[] = [];

  constructor(public blogService: BlogService) {}

  ngOnInit(): void {

    this.blogs = this.blogService.getBlogs();

  }

}