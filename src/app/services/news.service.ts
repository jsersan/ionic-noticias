import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

import { NewsResponse, Article, ArticlesByCategoryAndPage } from '../interfaces';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';



const apiKey = environment.apiKey;
const apiUrl = environment.apiUrl;

@Injectable({
  providedIn: 'root'
})
export class NewsService {

  private articlesByCategoryAndPage: ArticlesByCategoryAndPage = {};


  constructor( private http: HttpClient ) { }

  private executeQuery<T>( endpoint: string ) {
    console.log('Petición HTTP realizada');

    return this.http.get<T>(`${ apiUrl }${ endpoint }`, {
      params: { 
        apiKey: apiKey,
        country: 'us',
      }
    })
  }



  getTopHeadlines():Observable<Article[]> {

    return this.getTopHeadlinesByCategory('business');
    // return this.executeQuery<NewsResponse>(`/top-headlines?category=business`)
    //   .pipe(
    //     map( ({ articles }) => articles )
    //   );

  }

  getTopHeadlinesByCategory( category: string, loadMore: boolean = false ):Observable<Article[]> {
  let newCategory: string= '';

  console.log(category);
  switch(category){
    case 'negocios': newCategory = 'Business'; break;
    case 'entretenimiento': newCategory = 'Entertainment'; break;
    case 'salud': newCategory = 'Health'; break;
    case 'ciencia': newCategory = 'Science'; break;
    case 'deportes': newCategory = 'Sports'; break;
    case 'tecnologia': newCategory = 'Technology'; break;
  }
  console.log(newCategory);
    if ( loadMore ) {
      console.log(newCategory)
      return this.getArticlesByCategory( newCategory );
    }

    if ( this.articlesByCategoryAndPage[newCategory] ) {
      console.log(newCategory)
      return of(this.articlesByCategoryAndPage[newCategory].articles);
    }

    return this.getArticlesByCategory( newCategory );
   
  }


  private getArticlesByCategory( category: string ): Observable<Article[]> {

 

    if ( Object.keys( this.articlesByCategoryAndPage ).includes(category) ) {
      // Ya existe
      // this.articlesByCategoryAndPage[category].page += 0;
    } else {
      // No existe
      this.articlesByCategoryAndPage[category] = {
        page: 0,
        articles: []
      }
    }

    const page = this.articlesByCategoryAndPage[category].page + 1;

    return this.executeQuery<NewsResponse>(`/top-headlines?category=${ category }&page=${ page }`)
    .pipe(
      map( ({ articles }) => {

        if ( articles.length === 0 ) return this.articlesByCategoryAndPage[category].articles;

        this.articlesByCategoryAndPage[category] = {
          page: page,
          articles: [ ...this.articlesByCategoryAndPage[category].articles, ...articles ]
        }

        return this.articlesByCategoryAndPage[category].articles;
      })
    );
  

  }

}
